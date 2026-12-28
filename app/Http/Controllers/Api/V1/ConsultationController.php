<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreConsultationRequest;
use App\Http\Requests\UpdateConsultationStatusRequest;
use App\Models\AdminActivityLog;
use App\Models\Consultation;
use App\Models\ConsultationStatusLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ConsultationController extends Controller
{
    public function store(StoreConsultationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $consultation = DB::transaction(function () use ($validated, $request): Consultation {
            $now = now();
            $prefix = 'KONS-' . $now->format('Ym') . '-';
            $count = Consultation::where('registration_number', 'like', $prefix . '%')->lockForUpdate()->count();
            $registrationNumber = $prefix . str_pad((string) ($count + 1), 4, '0', STR_PAD_LEFT);

            $record = Consultation::create([
                'registration_number' => $registrationNumber,
                'full_name' => $validated['fullName'],
                'whatsapp' => $validated['whatsapp'],
                'email' => $validated['email'],
                'category' => $validated['category'],
                'subject' => $validated['subject'],
                'description' => $validated['description'],
                'privacy_accepted' => true,
                'submitted_at' => $now,
                'status' => 'Baru Masuk',
                'internal_notes' => '',
                'source_ip' => $request->ip(),
            ]);

            ConsultationStatusLog::create([
                'consultation_id' => $record->id,
                'status' => 'Baru Masuk',
                'note' => 'Permohonan dicatat melalui formulir resmi website.',
                'updated_by' => 'Pemohon (Portal Publik)',
                'updated_at' => $now,
            ]);

            AdminActivityLog::create([
                'actor' => 'Portal Publik',
                'action' => 'Permohonan konsultasi baru masuk',
                'target' => $registrationNumber,
                'logged_at' => $now,
            ]);

            return $record;
        });

        return response()->json([
            'registrationNumber' => $consultation->registration_number,
            'submittedAt' => $consultation->submitted_at->toIso8601String(),
            'status' => $consultation->status,
            'message' => 'Permohonan konsultasi berhasil dikirim dan dicatat.',
        ], 201);
    }

    public function index(): JsonResponse
    {
        $items = Consultation::with('history')
            ->orderByDesc('submitted_at')
            ->get()
            ->map(fn (Consultation $c) => $this->serializeConsultation($c));

        return response()->json(['data' => $items]);
    }

    public function updateStatus(UpdateConsultationStatusRequest $request, string $id): JsonResponse
    {
        $consultation = Consultation::findOrFail($id);
        $validated = $request->validated();
        $actorName = $request->user()?->name ?? 'Admin';
        $now = now();

        DB::transaction(function () use ($consultation, $validated, $actorName, $now): void {
            $consultation->update([
                'status' => $validated['status'],
                'internal_notes' => $validated['internalNotes'] ?? $consultation->internal_notes,
            ]);

            ConsultationStatusLog::create([
                'consultation_id' => $consultation->id,
                'status' => $validated['status'],
                'note' => trim((string) ($validated['logNote'] ?? '')) ?: 'Status diperbarui menjadi ' . $validated['status'] . '.',
                'updated_by' => $actorName,
                'updated_at' => $now,
            ]);

            AdminActivityLog::create([
                'actor' => $actorName,
                'action' => 'Mengubah status konsultasi ' . $consultation->registration_number,
                'target' => 'Status: ' . $validated['status'],
                'logged_at' => $now,
            ]);
        });

        $consultation->load('history');

        return response()->json([
            'data' => $this->serializeConsultation($consultation),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $consultation = Consultation::findOrFail($id);
        $regNo = $consultation->registration_number;
        $consultation->delete();

        AdminActivityLog::create([
            'actor' => request()->user()?->name ?? 'Admin',
            'action' => 'Menghapus arsip konsultasi',
            'target' => $regNo,
            'logged_at' => now(),
        ]);

        return response()->json(['deleted' => true]);
    }

    private function serializeConsultation(Consultation $c): array
    {
        return [
            'id' => (string) $c->id,
            'registrationNumber' => $c->registration_number,
            'fullName' => $c->full_name,
            'whatsapp' => $c->whatsapp,
            'email' => $c->email,
            'category' => $c->category,
            'subject' => $c->subject,
            'description' => $c->description,
            'privacyAccepted' => (bool) $c->privacy_accepted,
            'submittedAt' => $c->submitted_at->toIso8601String(),
            'status' => $c->status,
            'internalNotes' => $c->internal_notes ?? '',
            'history' => $c->history->map(fn (ConsultationStatusLog $h) => [
                'id' => (string) $h->id,
                'status' => $h->status,
                'note' => $h->note,
                'updatedBy' => $h->updated_by,
                'updatedAt' => $h->updated_at->toIso8601String(),
            ])->values()->all(),
        ];
    }
}
