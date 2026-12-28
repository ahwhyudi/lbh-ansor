import { useMemo, useState } from 'react';
import { Eye, Inbox, Search, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useInteraction } from '../../context/InteractionContext';
import type { ConsultationRequest, ConsultationStatus } from '../../types/cms';
import {
  CONSULTATION_STATUS_LIST,
  formatIndonesianDate,
  paginateItems,
} from '../../utils/validation';
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  Textarea,
  type BadgeTone,
} from '../../components/ui';

function statusTone(status: ConsultationStatus): BadgeTone {
  switch (status) {
    case 'Baru Masuk':
      return 'warning';
    case 'Dalam Peninjauan':
      return 'info';
    case 'Dihubungi':
      return 'info';
    case 'Dijadwalkan':
      return 'brand';
    case 'Selesai':
      return 'success';
    case 'Ditolak':
      return 'danger';
  }
}

export function AdminConsultations() {
  const { consultations, updateConsultationStatus, deleteConsultation } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ConsultationStatus>('Semua');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedItem: ConsultationRequest | undefined = consultations.find(
    (c) => c.id === selectedId
  );

  const [editStatus, setEditStatus] = useState<ConsultationStatus>('Baru Masuk');
  const [editNotes, setEditNotes] = useState('');
  const [editLogNote, setEditLogNote] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return consultations.filter((c) => {
      if (statusFilter !== 'Semua' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.registrationNumber.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [consultations, search, statusFilter]);

  const paginated = paginateItems(filtered, page, 6);

  const openDetail = (item: ConsultationRequest) => {
    setSelectedId(item.id);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes);
    setEditLogNote('');
  };

  const handleSaveStatus = async () => {
    if (!selectedItem || saving) return;
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan perubahan status...', () =>
        updateConsultationStatus(selectedItem.id, editStatus, editNotes, editLogNote)
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal memperbarui status permohonan.');
        return;
      }
      setEditLogNote('');
      toast.success(`Status ${selectedItem.registrationNumber} berhasil diperbarui.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConsultation = async (item: ConsultationRequest) => {
    const ok = await confirm({
      title: 'Hapus Permohonan Konsultasi?',
      description: `Permohonan ${item.registrationNumber} atas nama ${item.fullName} beserta riwayatnya akan dihapus permanen.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus permohonan...', () =>
      deleteConsultation(item.id)
    );
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus permohonan konsultasi.');
      return;
    }
    if (selectedId === item.id) setSelectedId(null);
    toast.success(`Permohonan ${item.registrationNumber} berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Permohonan Konsultasi"
        description="Akses terbatas internal admin. Data pemohon tidak pernah ditampilkan pada halaman publik."
      />

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="cons-search" className="sr-only">
            Cari permohonan konsultasi
          </label>
          <Search
            className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            id="cons-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari no. registrasi, nama pemohon, atau subjek..."
            className="pl-10"
          />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label
            htmlFor="cons-status-filter"
            className="text-[13px] font-medium text-[#525B56] whitespace-nowrap"
          >
            Status
          </label>
          <Select
            id="cons-status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'Semua' | ConsultationStatus);
              setPage(1);
            }}
            className="w-full sm:w-48"
          >
            <option value="Semua">Semua Status</option>
            {CONSULTATION_STATUS_LIST.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Empty State */}
      {paginated.items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-5 h-5" aria-hidden="true" />}
          title="Tidak ada permohonan konsultasi"
          description="Tidak ditemukan data yang sesuai dengan pencarian atau filter status saat ini."
        />
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {paginated.items.map((item) => (
              <Card key={item.id} padding="sm" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-[12px] font-semibold text-[#154A14]">
                      {item.registrationNumber}
                    </p>
                    <p className="text-[14.5px] font-semibold text-[#1F2421] mt-0.5 leading-snug">
                      {item.fullName}
                    </p>
                    <p className="text-[12.5px] text-[#525B56]">{item.whatsapp}</p>
                  </div>
                  <StatusBadge tone={statusTone(item.status)}>{item.status}</StatusBadge>
                </div>

                <div className="text-[13px] text-[#525B56] border-t border-[#E3E8E3] pt-2.5">
                  <p className="font-medium text-[#1F2421]">{item.category}</p>
                  <p className="truncate mt-0.5">{item.subject}</p>
                  <p className="text-[12px] text-[#66706A] mt-1">
                    {formatIndonesianDate(item.submittedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => openDetail(item)}
                    className="flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Lihat Detail</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Hapus permohonan ${item.registrationNumber}`}
                    onClick={() => void handleDeleteConsultation(item)}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table Layout */}
          <Card padding="none" className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                    <th className="py-3 px-3.5 whitespace-nowrap">No. Reg</th>
                    <th className="py-3 px-3.5">Pemohon</th>
                    <th className="py-3 px-3.5">Kategori &amp; Subjek</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Tanggal</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Status</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8E3] text-[13.5px]">
                  {paginated.items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                      <td className="py-3.5 px-3.5 font-mono-tabular text-[12.5px] font-semibold text-[#154A14] whitespace-nowrap">
                        {item.registrationNumber}
                      </td>
                      <td className="py-3.5 px-3.5 min-w-[140px]">
                        <p className="font-medium text-[#1F2421] leading-snug">{item.fullName}</p>
                        <p className="text-[12px] text-[#525B56]">{item.whatsapp}</p>
                      </td>
                      <td className="py-3.5 px-3.5 max-w-[200px]">
                        <p className="text-[13px] font-medium text-[#1F2421] truncate">
                          {item.category}
                        </p>
                        <p className="text-[12px] text-[#525B56] truncate">
                          {item.subject}
                        </p>
                      </td>
                      <td className="py-3.5 px-3.5 text-[12.5px] text-[#525B56] whitespace-nowrap">
                        {formatIndonesianDate(item.submittedAt)}
                      </td>
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <StatusBadge tone={statusTone(item.status)}>{item.status}</StatusBadge>
                      </td>
                      <td className="py-3.5 px-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() => openDetail(item)}
                            aria-label={`Detail permohonan ${item.registrationNumber}`}
                            className="px-2.5"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Detail</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleDeleteConsultation(item)}
                            aria-label={`Hapus permohonan ${item.registrationNumber}`}
                            className="text-[#525B56] hover:text-[#991B1B] hover:bg-[#FEF1F1] px-2"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            currentPage={paginated.currentPage}
            totalPages={paginated.totalPages}
            totalItems={paginated.totalItems}
            shownCount={paginated.items.length}
            itemLabel="permohonan"
            onPageChange={setPage}
          />
        </>
      )}

      {/* Detail & Status Workflow Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedId(null)}
        title="Detail Permohonan Konsultasi"
        subtitle={selectedItem?.registrationNumber}
        size="lg"
        footer={
          <>
            <Button variant="secondary" disabled={saving} onClick={() => setSelectedId(null)}>
              Tutup
            </Button>
            <Button disabled={saving} onClick={() => void handleSaveStatus()}>
              {saving ? 'Menyimpan...' : 'Simpan Perubahan Status'}
            </Button>
          </>
        }
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F7F9F6] rounded-lg text-[14px]">
              <div>
                <span className="block text-[12px] text-[#66706A]">Nama Pemohon</span>
                <span className="font-semibold text-[#1F2421]">{selectedItem.fullName}</span>
              </div>
              <div>
                <span className="block text-[12px] text-[#66706A]">Nomor WhatsApp</span>
                <span className="font-semibold text-[#1F2421]">{selectedItem.whatsapp}</span>
              </div>
              <div>
                <span className="block text-[12px] text-[#66706A]">Email</span>
                <span className="text-[#1F2421] break-all">{selectedItem.email}</span>
              </div>
              <div>
                <span className="block text-[12px] text-[#66706A]">Kategori Masalah</span>
                <span className="font-medium text-[#154A14]">{selectedItem.category}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[12px] text-[#66706A]">Subjek</span>
                <span className="font-semibold text-[#1F2421]">{selectedItem.subject}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[12px] text-[#66706A]">Ringkasan Permasalahan</span>
                <p className="mt-1 text-[14px] text-[#1F2421] leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>
            </div>

            <div className="space-y-4 border-t border-[#E3E8E3] pt-5">
              <h3 className="font-heading font-semibold text-[14.5px] text-[#1F2421]">
                Pembaruan Status &amp; Catatan Internal
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="edit-cons-status" label="Status Konsultasi">
                  <Select
                    id="edit-cons-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ConsultationStatus)}
                  >
                    {CONSULTATION_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field id="edit-cons-log" label="Keterangan Riwayat Perubahan">
                  <Input
                    id="edit-cons-log"
                    type="text"
                    value={editLogNote}
                    onChange={(e) => setEditLogNote(e.target.value)}
                    placeholder="Contoh: Pemohon sudah dihubungi via WA"
                  />
                </Field>
              </div>

              <Field
                id="edit-cons-notes"
                label="Catatan Internal Petugas (Tidak Tampil ke Pemohon)"
              >
                <Textarea
                  id="edit-cons-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Tambahkan catatan tindak lanjut internal..."
                />
              </Field>
            </div>

            <div className="border-t border-[#E3E8E3] pt-5">
              <h3 className="font-heading font-semibold text-[14.5px] text-[#1F2421] mb-3">
                Riwayat Perubahan Status
              </h3>
              <div className="space-y-2.5">
                {selectedItem.history.map((h) => (
                  <div
                    key={h.id}
                    className="p-3.5 bg-[#F7F9F6] rounded-lg text-[13px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#154A14]">{h.status}</span>
                      <span className="font-mono-tabular text-[12px] text-[#66706A]">
                        {formatIndonesianDate(h.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#1F2421]">{h.note}</p>
                    <p className="mt-0.5 text-[12px] text-[#66706A]">Oleh: {h.updatedBy}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
