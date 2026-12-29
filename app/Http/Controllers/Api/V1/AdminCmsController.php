<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateContactRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Requests\UpdateSettingsRequest;
use App\Http\Requests\UpsertActivityRequest;
use App\Http\Requests\UpsertArticleRequest;
use App\Http\Requests\UpsertServiceRequest;
use App\Http\Requests\UpsertTeamMemberRequest;
use App\Models\Activity;
use App\Models\AdminActivityLog;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Consultation;
use App\Models\ContactInfo;
use App\Models\LegalService;
use App\Models\MediaAsset;
use App\Models\OrganizationProfile;
use App\Models\TeamMember;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminCmsController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $profile = OrganizationProfile::first();
        $contact = ContactInfo::first();
        $settings = WebsiteSetting::first();

        return response()->json([
            'profile' => $profile ? [
                'name' => $profile->name,
                'tagline' => $profile->tagline,
                'shortDescription' => $profile->short_description,
                'historyTitle' => $profile->history_title,
                'historyContent' => $profile->history_content,
                'profileContent' => $profile->profile_content,
                'vision' => $profile->vision,
                'missions' => $profile->missions ?? [],
                'values' => $profile->values ?? [],
                'communityCommitment' => $profile->community_commitment,
                'legalNote' => $profile->legal_note,
            ] : null,
            'services' => LegalService::orderBy('sort_order')->get()->map(fn (LegalService $s) => [
                'id' => (string) $s->id,
                'slug' => $s->slug,
                'name' => $s->name,
                'category' => $s->category,
                'iconName' => $s->icon_name,
                'shortDescription' => $s->short_description,
                'fullDescription' => $s->full_description,
                'scope' => $s->scope ?? [],
                'consultableIssues' => $s->consultable_issues ?? [],
                'procedures' => $s->procedures ?? [],
                'requiredDocuments' => $s->required_documents ?? [],
                'faqs' => $s->faqs ?? [],
                'isActive' => (bool) $s->is_active,
                'status' => $s->status,
                'order' => $s->sort_order,
            ]),
            'team' => TeamMember::orderBy('sort_order')->get()->map(fn (TeamMember $t) => [
                'id' => (string) $t->id,
                'slug' => $t->slug,
                'name' => $t->name,
                'role' => $t->role,
                'specialization' => $t->specialization,
                'education' => $t->education,
                'experience' => $t->experience,
                'shortBio' => $t->short_bio,
                'photoUrl' => $t->photo_url ?? '',
                'isPlaceholder' => (bool) $t->is_placeholder,
                'status' => $t->status,
                'order' => $t->sort_order,
            ]),
            'activities' => Activity::orderByDesc('activity_date')->get()->map(fn (Activity $a) => [
                'id' => (string) $a->id,
                'slug' => $a->slug,
                'title' => $a->title,
                'category' => $a->category,
                'date' => $a->activity_date->format('Y-m-d'),
                'location' => $a->location,
                'shortDescription' => $a->short_description,
                'fullDescription' => $a->full_description,
                'imageUrl' => $a->image_url,
                'status' => $a->status,
            ]),
            'articleCategories' => ArticleCategory::orderBy('name')->get()->map(fn (ArticleCategory $c) => [
                'id' => (string) $c->id,
                'name' => $c->name,
                'slug' => $c->slug,
                'description' => $c->description ?? '',
            ]),
            'articles' => Article::orderByDesc('published_at')->get()->map(fn (Article $art) => [
                'id' => (string) $art->id,
                'slug' => $art->slug,
                'title' => $art->title,
                'category' => $art->category,
                'author' => $art->author,
                'publishedAt' => $art->published_at->format('Y-m-d'),
                'readTimeMinutes' => $art->read_time_minutes,
                'summary' => $art->summary,
                'imageUrl' => $art->image_url,
                'sections' => $art->sections ?? [],
                'views' => $art->views,
                'status' => $art->status,
            ]),
            'consultations' => Consultation::with('history')->orderByDesc('submitted_at')->get()->map(fn (Consultation $c) => [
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
                'history' => $c->history->map(fn ($h) => [
                    'id' => (string) $h->id,
                    'status' => $h->status,
                    'note' => $h->note,
                    'updatedBy' => $h->updated_by,
                    'updatedAt' => $h->updated_at->toIso8601String(),
                ])->values()->all(),
            ]),
            'media' => MediaAsset::orderByDesc('uploaded_at')->get()->map(fn (MediaAsset $m) => [
                'id' => (string) $m->id,
                'title' => $m->title,
                'url' => $m->url,
                'category' => $m->category,
                'uploadedAt' => $m->uploaded_at->format('Y-m-d'),
                'caption' => $m->caption ?? '',
            ]),
            'contact' => $contact ? [
                'address' => $contact->address,
                'cityRegion' => $contact->city_region,
                'whatsappNumber' => $contact->whatsapp_number,
                'whatsappDisplay' => $contact->whatsapp_display,
                'email' => $contact->email,
                'operationalHours' => $contact->operational_hours ?? [],
                'latitude' => $contact->latitude,
                'longitude' => $contact->longitude,
                'instagramUrl' => $contact->instagram_url ?? '',
                'facebookUrl' => $contact->facebook_url ?? '',
                'youtubeUrl' => $contact->youtube_url ?? '',
            ] : null,
            'settings' => $settings ? [
                'siteTitle' => $settings->site_title,
                'metaDescription' => $settings->meta_description,
                'heroHeadline' => $settings->hero_headline,
                'heroSubheadline' => $settings->hero_subheadline,
                'ctaHeadline' => $settings->cta_headline,
                'ctaDescription' => $settings->cta_description,
                'demoNoticeVisible' => (bool) $settings->demo_notice_visible,
                'laravelApiBaseUrl' => $settings->laravel_api_base_url ?? '',
            ] : null,
            'users' => User::orderBy('id')->get()->map(fn (User $u) => [
                'id' => (string) $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'status' => $u->status,
                'lastLogin' => $u->last_login_at ? $u->last_login_at->format('Y-m-d H:i') . ' WIB' : '-',
            ]),
            'logs' => AdminActivityLog::orderByDesc('logged_at')->limit(25)->get()->map(fn (AdminActivityLog $l) => [
                'id' => (string) $l->id,
                'actor' => $l->actor,
                'action' => $l->action,
                'target' => $l->target,
                'timestamp' => $l->logged_at->format('d/m/Y H:i') . ' WIB',
            ]),
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $v = $request->validated();
        $profile = OrganizationProfile::firstOrNew(['id' => 1]);
        $profile->fill([
            'name' => $v['name'],
            'tagline' => $v['tagline'],
            'short_description' => $v['shortDescription'],
            'history_title' => $v['historyTitle'],
            'history_content' => $v['historyContent'],
            'profile_content' => $v['profileContent'],
            'vision' => $v['vision'],
            'missions' => $v['missions'],
            'values' => $v['values'],
            'community_commitment' => $v['communityCommitment'],
            'legal_note' => $v['legalNote'],
        ])->save();

        $this->logAction($request, 'Memperbarui profil organisasi', $v['name']);

        return response()->json(['updated' => true]);
    }

    public function upsertService(UpsertServiceRequest $request, ?string $id = null): JsonResponse
    {
        $v = $request->validated();
        $service = $id ? LegalService::findOrFail($id) : new LegalService();
        $service->fill([
            'slug' => $v['slug'] ?: Str::slug($v['name']),
            'name' => $v['name'],
            'category' => $v['category'],
            'icon_name' => $v['iconName'] ?? 'Scale',
            'short_description' => $v['shortDescription'],
            'full_description' => $v['fullDescription'],
            'scope' => $v['scope'] ?? [],
            'consultable_issues' => $v['consultableIssues'] ?? [],
            'procedures' => $v['procedures'] ?? [],
            'required_documents' => $v['requiredDocuments'] ?? [],
            'faqs' => $v['faqs'] ?? [],
            'is_active' => $v['isActive'],
            'status' => $v['status'],
            'sort_order' => $v['order'] ?? 1,
        ])->save();

        $this->logAction($request, $id ? 'Mengubah layanan hukum' : 'Menambahkan layanan hukum', $service->name);

        return response()->json(['id' => (string) $service->id], $id ? 200 : 201);
    }

    public function toggleService(Request $request, string $id): JsonResponse
    {
        $service = LegalService::findOrFail($id);
        $service->update(['is_active' => ! $service->is_active]);

        $this->logAction(
            $request,
            $service->is_active ? 'Mengaktifkan layanan hukum' : 'Menonaktifkan layanan hukum',
            $service->name
        );

        return response()->json(['isActive' => (bool) $service->is_active]);
    }

    public function deleteService(Request $request, string $id): JsonResponse
    {
        $service = LegalService::findOrFail($id);
        $name = $service->name;
        $service->delete();
        $this->logAction($request, 'Menghapus layanan hukum', $name);

        return response()->json(['deleted' => true]);
    }

    public function upsertTeamMember(UpsertTeamMemberRequest $request, ?string $id = null): JsonResponse
    {
        $v = $request->validated();
        $member = $id ? TeamMember::findOrFail($id) : new TeamMember();
        $oldPhotoUrl = $member->photo_url;
        $newPhotoUrl = $v['photoUrl'] ?? '';

        $member->fill([
            'slug' => $v['slug'] ?: Str::slug($v['name']),
            'name' => $v['name'],
            'role' => $v['role'],
            'specialization' => $v['specialization'],
            'education' => $v['education'] ?? '',
            'experience' => $v['experience'] ?? '',
            'short_bio' => $v['shortBio'],
            'photo_url' => $newPhotoUrl,
            'is_placeholder' => $v['isPlaceholder'],
            'status' => $v['status'],
            'sort_order' => $v['order'] ?? 1,
        ])->save();

        if ($oldPhotoUrl && $oldPhotoUrl !== $newPhotoUrl) {
            $this->deleteStorageFileIfUnreferenced($oldPhotoUrl);
        }

        $this->logAction($request, $id ? 'Mengubah profil tim' : 'Menambahkan anggota tim', $member->name);

        return response()->json(['id' => (string) $member->id], $id ? 200 : 201);
    }

    public function deleteTeamMember(Request $request, string $id): JsonResponse
    {
        $member = TeamMember::findOrFail($id);
        $name = $member->name;
        $oldPhotoUrl = $member->photo_url;
        $member->delete();
        if ($oldPhotoUrl) {
            $this->deleteStorageFileIfUnreferenced($oldPhotoUrl);
        }
        $this->logAction($request, 'Menghapus anggota tim', $name);

        return response()->json(['deleted' => true]);
    }

    public function upsertActivity(UpsertActivityRequest $request, ?string $id = null): JsonResponse
    {
        $v = $request->validated();
        $activity = $id ? Activity::findOrFail($id) : new Activity();
        $oldImageUrl = $activity->image_url;

        $activity->fill([
            'slug' => $v['slug'] ?: Str::slug($v['title']),
            'title' => $v['title'],
            'category' => $v['category'],
            'activity_date' => $v['date'],
            'location' => $v['location'],
            'short_description' => $v['shortDescription'],
            'full_description' => $v['fullDescription'],
            'image_url' => $v['imageUrl'],
            'status' => $v['status'],
        ])->save();

        if ($oldImageUrl && $oldImageUrl !== $v['imageUrl']) {
            $this->deleteStorageFileIfUnreferenced($oldImageUrl);
        }

        $this->logAction($request, $id ? 'Memperbarui kegiatan' : 'Menambahkan kegiatan', $activity->title);

        return response()->json(['id' => (string) $activity->id], $id ? 200 : 201);
    }

    public function deleteActivity(Request $request, string $id): JsonResponse
    {
        $activity = Activity::findOrFail($id);
        $title = $activity->title;
        $oldImageUrl = $activity->image_url;
        $activity->delete();
        if ($oldImageUrl) {
            $this->deleteStorageFileIfUnreferenced($oldImageUrl);
        }
        $this->logAction($request, 'Menghapus dokumentasi kegiatan', $title);

        return response()->json(['deleted' => true]);
    }

    public function upsertArticleCategory(Request $request, ?string $id = null): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);
        $cat = $id ? ArticleCategory::findOrFail($id) : new ArticleCategory();
        $cat->fill([
            'name' => $v['name'],
            'slug' => $v['slug'] ?: Str::slug($v['name']),
            'description' => $v['description'] ?? '',
        ])->save();

        $this->logAction($request, $id ? 'Mengubah kategori artikel' : 'Menambahkan kategori artikel', $cat->name);

        return response()->json(['id' => (string) $cat->id], $id ? 200 : 201);
    }

    public function deleteArticleCategory(Request $request, string $id): JsonResponse
    {
        $cat = ArticleCategory::findOrFail($id);
        $name = $cat->name;
        $cat->delete();
        $this->logAction($request, 'Menghapus kategori artikel', $name);

        return response()->json(['deleted' => true]);
    }

    public function upsertArticle(UpsertArticleRequest $request, ?string $id = null): JsonResponse
    {
        $v = $request->validated();
        $cat = ArticleCategory::where('name', $v['category'])->first();
        $article = $id ? Article::findOrFail($id) : new Article();
        $oldImageUrl = $article->image_url;

        $article->fill([
            'article_category_id' => $cat?->id,
            'slug' => $v['slug'] ?: Str::slug($v['title']),
            'title' => $v['title'],
            'category' => $v['category'],
            'author' => $v['author'],
            'published_at' => $v['publishedAt'],
            'read_time_minutes' => $v['readTimeMinutes'] ?? 4,
            'summary' => $v['summary'],
            'image_url' => $v['imageUrl'],
            'sections' => $v['sections'],
            'status' => $v['status'],
        ])->save();

        if ($oldImageUrl && $oldImageUrl !== $v['imageUrl']) {
            $this->deleteStorageFileIfUnreferenced($oldImageUrl);
        }

        $this->logAction($request, $id ? 'Memperbarui artikel' : 'Menerbitkan artikel baru', $article->title);

        return response()->json(['id' => (string) $article->id], $id ? 200 : 201);
    }

    public function deleteArticle(Request $request, string $id): JsonResponse
    {
        $article = Article::findOrFail($id);
        $title = $article->title;
        $oldImageUrl = $article->image_url;
        $article->delete();
        if ($oldImageUrl) {
            $this->deleteStorageFileIfUnreferenced($oldImageUrl);
        }
        $this->logAction($request, 'Menghapus artikel', $title);

        return response()->json(['deleted' => true]);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $contentLength = (int) $request->server('CONTENT_LENGTH', 0);
        if (! $request->hasFile('image') && empty($request->all()) && $contentLength > 0) {
            $postMax = ini_get('post_max_size') ?: '8M';
            return response()->json([
                'message' => "Ukuran file melebihi batas server PHP (post_max_size={$postMax}). Naikkan upload_max_filesize dan post_max_size di php.ini (mis. 8M / 10M).",
            ], 413);
        }

        if ($request->hasFile('image')) {
            $rawFile = $request->file('image');
            if ($rawFile && ! $rawFile->isValid()) {
                $errorCode = $rawFile->getError();
                if ($errorCode === UPLOAD_ERR_INI_SIZE || $errorCode === UPLOAD_ERR_FORM_SIZE) {
                    $uploadMax = ini_get('upload_max_filesize') ?: '2M';
                    return response()->json([
                        'message' => "Ukuran gambar melebihi batas server PHP (upload_max_filesize={$uploadMax}). Naikkan upload_max_filesize dan post_max_size di php.ini (mis. 8M / 10M).",
                    ], 413);
                }

                $errorMessages = [
                    UPLOAD_ERR_PARTIAL => 'File hanya terunggah sebagian. Silakan coba lagi.',
                    UPLOAD_ERR_NO_FILE => 'Pilih file gambar untuk diunggah.',
                    UPLOAD_ERR_NO_TMP_DIR => 'Folder sementara server PHP tidak tersedia. Periksa konfigurasi upload_tmp_dir.',
                    UPLOAD_ERR_CANT_WRITE => 'Server gagal menulis file ke disk. Periksa izin folder storage/app/public.',
                    UPLOAD_ERR_EXTENSION => 'Unggahan gambar dihentikan oleh ekstensi PHP.',
                ];

                return response()->json([
                    'message' => $errorMessages[$errorCode] ?? 'Gagal mengunggah gambar ke server.',
                ], 422);
            }
        }

        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'folder' => ['nullable', 'string', Rule::in(['media', 'articles', 'activities', 'team'])],
        ], [
            'image.required' => 'Pilih file gambar untuk diunggah.',
            'image.file' => 'File gambar tidak dapat dibaca oleh server.',
            'image.uploaded' => 'File gagal diunggah. Periksa batas upload_max_filesize/post_max_size di php.ini dan izin folder storage.',
            'image.image' => 'File yang dipilih bukan gambar yang valid.',
            'image.mimes' => 'Format file tidak didukung. Gunakan JPG, JPEG, PNG, atau WebP.',
            'image.max' => 'Ukuran gambar melebihi batas maksimal 5 MB.',
        ]);

        $file = $request->file('image');
        $folder = $validated['folder'] ?? 'media';
        $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
        if (! in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
            return response()->json([
                'message' => 'Format file tidak didukung. Gunakan JPG, JPEG, PNG, atau WebP.',
            ], 422);
        }

        $disk = Storage::disk('public');
        $directory = "uploads/{$folder}";
        if (! $disk->exists($directory)) {
            $disk->makeDirectory($directory);
        }

        $safeName = time() . '-' . Str::uuid()->toString() . '.' . ($ext === 'jpeg' ? 'jpg' : $ext);
        $storedPath = $file->storeAs($directory, $safeName, 'public');
        if ($storedPath === false || $storedPath === '') {
            return response()->json([
                'message' => 'Gagal menyimpan file gambar ke storage server. Pastikan folder storage/app/public dapat ditulis.',
            ], 500);
        }

        $url = '/storage/' . ltrim($storedPath, '/');
        return response()->json([
            'url' => $url,
            'path' => $storedPath,
            'originalName' => basename($file->getClientOriginalName()),
            'mimeType' => $file->getMimeType() ?: 'image/' . ($ext === 'jpg' ? 'jpeg' : $ext),
            'size' => $file->getSize(),
            'folder' => $folder,
            'uploadedAt' => now()->format('Y-m-d'),
        ], 201);
    }

    public function deleteUpload(Request $request): JsonResponse
    {
        $v = $request->validate([
            'url' => ['required', 'string', 'max:500'],
        ]);

        $deleted = $this->deleteStorageFileIfUnreferenced($v['url']);
        return response()->json(['deleted' => $deleted]);
    }

    public function addMedia(Request $request): JsonResponse
    {
        $v = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'url' => ['required', 'string', 'max:500'],
            'category' => ['required', 'string', 'max:80'],
            'caption' => ['nullable', 'string', 'max:500'],
        ]);

        if (! $this->isSafeImageUrl($v['url'])) {
            return response()->json([
                'message' => 'URL gambar tidak valid atau menggunakan protokol yang tidak diizinkan.',
            ], 422);
        }

        $asset = MediaAsset::create([
            'title' => $v['title'],
            'url' => trim($v['url']),
            'category' => $v['category'],
            'uploaded_at' => now()->format('Y-m-d'),
            'caption' => $v['caption'] ?? $v['title'],
        ]);

        $this->logAction($request, 'Menambahkan aset media', $asset->title);

        return response()->json(['id' => (string) $asset->id], 201);
    }

    public function updateMedia(Request $request, string $id): JsonResponse
    {
        $v = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'url' => ['required', 'string', 'max:500'],
            'category' => ['required', 'string', 'max:80'],
            'caption' => ['nullable', 'string', 'max:500'],
        ]);

        if (! $this->isSafeImageUrl($v['url'])) {
            return response()->json([
                'message' => 'URL gambar tidak valid atau menggunakan protokol yang tidak diizinkan.',
            ], 422);
        }

        $asset = MediaAsset::findOrFail($id);
        $oldUrl = $asset->url;
        $asset->fill([
            'title' => $v['title'],
            'url' => trim($v['url']),
            'category' => $v['category'],
            'caption' => $v['caption'] ?? $v['title'],
        ])->save();

        if ($oldUrl && $oldUrl !== $v['url']) {
            $this->deleteStorageFileIfUnreferenced($oldUrl);
        }

        $this->logAction($request, 'Memperbarui aset media', $asset->title);

        return response()->json(['id' => (string) $asset->id]);
    }

    public function deleteMedia(Request $request, string $id): JsonResponse
    {
        $asset = MediaAsset::findOrFail($id);
        $title = $asset->title;
        $oldUrl = $asset->url;
        $asset->delete();
        if ($oldUrl) {
            $this->deleteStorageFileIfUnreferenced($oldUrl);
        }
        $this->logAction($request, 'Menghapus aset media', $title);

        return response()->json(['deleted' => true]);
    }

    public function updateContact(UpdateContactRequest $request): JsonResponse
    {
        $v = $request->validated();
        $contact = ContactInfo::firstOrNew(['id' => 1]);
        $contact->fill([
            'address' => $v['address'],
            'city_region' => $v['cityRegion'],
            'whatsapp_number' => $v['whatsappNumber'],
            'whatsapp_display' => $v['whatsappDisplay'],
            'email' => $v['email'],
            'operational_hours' => $v['operationalHours'],
            'latitude' => $v['latitude'],
            'longitude' => $v['longitude'],
            'instagram_url' => $v['instagramUrl'] ?? '',
            'facebook_url' => $v['facebookUrl'] ?? '',
            'youtube_url' => $v['youtubeUrl'] ?? '',
        ])->save();

        $this->logAction($request, 'Memperbarui informasi kontak', $v['email']);

        return response()->json(['updated' => true]);
    }

    public function updateSettings(UpdateSettingsRequest $request): JsonResponse
    {
        $v = $request->validated();
        $settings = WebsiteSetting::firstOrNew(['id' => 1]);
        $settings->fill([
            'site_title' => $v['siteTitle'],
            'meta_description' => $v['metaDescription'],
            'hero_headline' => $v['heroHeadline'],
            'hero_subheadline' => $v['heroSubheadline'],
            'cta_headline' => $v['ctaHeadline'],
            'cta_description' => $v['ctaDescription'],
            'demo_notice_visible' => $v['demoNoticeVisible'],
            'laravel_api_base_url' => $v['laravelApiBaseUrl'] ?? '',
        ])->save();

        $this->logAction($request, 'Memperbarui pengaturan website', $v['siteTitle']);

        return response()->json(['updated' => true]);
    }

    public function upsertUser(Request $request, ?string $id = null): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($id)],
            'role' => ['required', Rule::in(['Super Admin', 'Editor Konten', 'Petugas Konsultasi'])],
            'status' => ['required', Rule::in(['Aktif', 'Nonaktif'])],
            'password' => [$id ? 'nullable' : 'required', 'string', 'min:10'],
        ]);

        $user = $id ? User::findOrFail($id) : new User();
        $user->name = $v['name'];
        $user->email = strtolower(trim($v['email']));
        $user->role = $v['role'];
        $user->status = $v['status'];
        if (! empty($v['password'])) {
            $user->password = Hash::make($v['password']);
        }
        $user->save();

        $this->logAction($request, $id ? 'Mengubah akun admin' : 'Menambahkan akun admin', $user->email);

        return response()->json(['id' => (string) $user->id], $id ? 200 : 201);
    }

    public function deleteUser(Request $request, string $id): JsonResponse
    {
        if ((string) $request->user()?->id === $id) {
            return response()->json(['message' => 'Tidak dapat menghapus akun Anda sendiri.'], 422);
        }

        $user = User::findOrFail($id);
        $email = $user->email;
        $user->delete();
        $this->logAction($request, 'Menghapus akun admin', $email);

        return response()->json(['deleted' => true]);
    }

    private function isImageUrlReferenced(string $url): bool
    {
        return MediaAsset::where('url', $url)->exists()
            || Article::where('image_url', $url)->exists()
            || Activity::where('image_url', $url)->exists()
            || TeamMember::where('photo_url', $url)->exists();
    }

    private function isSafeImageUrl(string $url): bool
    {
        $trimmed = trim($url);
        if ($trimmed === '') {
            return false;
        }
        if (str_starts_with($trimmed, '/')) {
            return ! str_starts_with($trimmed, '//');
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https'], true);
    }

    private function deleteStorageFileIfUnreferenced(string $url): bool
    {
        if (! preg_match('#^/storage/(uploads/(?:media|articles|activities|team)/[a-zA-Z0-9._-]+)$#', $url, $m)) {
            return false;
        }
        if ($this->isImageUrlReferenced($url)) {
            return false;
        }
        $disk = Storage::disk('public');
        if ($disk->exists($m[1])) {
            return $disk->delete($m[1]);
        }
        return false;
    }

    private function logAction(Request $request, string $action, string $target): void
    {
        AdminActivityLog::create([
            'actor' => $request->user()?->name ?? 'Admin',
            'action' => $action,
            'target' => $target,
            'logged_at' => now(),
        ]);
    }
}
