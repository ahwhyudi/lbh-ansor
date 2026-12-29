import { useMemo, useState } from 'react';
import { Check, Edit3, Image as ImageIcon, Plus, Search, Trash2, X } from 'lucide-react';
import { InstitutionalImage } from '../../components/common/InstitutionalImage';
import { useCms } from '../../context/CmsContext';
import { useInteraction } from '../../context/InteractionContext';
import type {
  ActivityCategory,
  ActivityItem,
  ArticleCategory,
  ArticleItem,
  LegalService,
  PublishStatus,
  TeamMember,
} from '../../types/cms';
import { AVAILABLE_SERVICE_ICONS } from '../../utils/icons';
import { formatIndonesianDate, paginateItems, slugify } from '../../utils/validation';
import { GalleryImageUploader, ImageUploader } from '../../components/ui/imageUpLoader';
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
} from '../../components/ui';

/* ---------- 1. LAYANAN HUKUM MANAGER ---------- */
export function AdminServicesManager() {
  const { services, upsertService, deleteService, toggleServiceActive } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | PublishStatus>('Semua');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<LegalService | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...services]
      .sort((a, b) => a.order - b.order)
      .filter((s) => (statusFilter === 'Semua' ? true : s.status === statusFilter))
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      );
  }, [services, search, statusFilter]);

  const paginated = paginateItems(filtered, page, 6);

  const openNew = () => {
    setErrors({});
    setEditing({
      id: `srv-${Date.now()}`,
      slug: '',
      name: '',
      category: 'Non-Litigasi',
      iconName: 'Scale',
      shortDescription: '',
      fullDescription: '',
      scope: ['Konsultasi awal permasalahan hukum'],
      consultableIssues: ['Permasalahan umum terkait bidang layanan'],
      procedures: ['Mengajukan permohonan melalui formulir Kontak'],
      requiredDocuments: ['Kartu identitas diri (KTP)'],
      faqs: [],
      isActive: true,
      status: 'published',
      order: services.length + 1,
    });
  };

  const handleSave = async () => {
    if (!editing || saving) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.name.trim()) nextErrors.name = 'Nama layanan wajib diisi.';
    if (!editing.shortDescription.trim()) {
      nextErrors.shortDescription = 'Deskripsi singkat wajib diisi.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan layanan hukum...', () =>
        upsertService({
          ...editing,
          name: editing.name.trim(),
          slug: editing.slug.trim() || slugify(editing.name),
        })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan layanan hukum.');
        return;
      }
      setEditing(null);
      toast.success('Data layanan hukum berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (srv: LegalService) => {
    const res = await withLoading('Mengubah status layanan...', () =>
      toggleServiceActive(srv.id)
    );
    if (!res.ok) {
      toast.error(res.error || 'Gagal mengubah status layanan.');
      return;
    }
    toast.success(
      `Layanan "${srv.name}" ${srv.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`
    );
  };

  const handleDelete = async (srv: LegalService) => {
    const ok = await confirm({
      title: 'Hapus Layanan Hukum?',
      description: `Layanan "${srv.name}" akan dihapus permanen dari website dan dashboard.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus layanan...', () => deleteService(srv.id));
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus layanan hukum.');
      return;
    }
    toast.success(`Layanan "${srv.name}" berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Layanan Hukum"
        description="Aktifkan, nonaktifkan, atau sunting layanan sesuai kewenangan dan kapasitas organisasi."
        action={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Layanan</span>
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <label htmlFor="srv-search" className="sr-only">
            Cari layanan hukum
          </label>
          <Search
            className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            id="srv-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari layanan..."
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter status layanan"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'Semua' | PublishStatus);
            setPage(1);
          }}
          className="w-full sm:w-44"
        >
          <option value="Semua">Semua Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </Select>
      </div>

      {paginated.items.length === 0 ? (
        <EmptyState
          title="Tidak ada layanan ditemukan"
          description="Coba ubah kata kunci pencarian atau tambahkan layanan baru."
        />
      ) : (
        <>
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                    <th className="py-3.5 px-4">Nama Layanan</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Status Publik</th>
                    <th className="py-3.5 px-4">Ketersediaan</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
                  {paginated.items.map((srv) => (
                    <tr key={srv.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-[#1F2421]">{srv.name}</td>
                      <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{srv.category}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge tone={srv.status === 'published' ? 'brand' : 'neutral'}>
                          {srv.status === 'published' ? 'Published' : 'Draft'}
                        </StatusBadge>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggle(srv)}
                          aria-label={`Ubah status aktif layanan ${srv.name}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-[12.5px] rounded-md border font-medium cursor-pointer transition-colors ${
                            srv.isActive
                              ? 'bg-[#EAF1E8] text-[#154A14] border-[#C6D8C2] hover:bg-[#DCE9D8]'
                              : 'bg-[#FEF1F1] text-[#991B1B] border-[#F5C2C2] hover:bg-[#FDE2E2]'
                          }`}
                        >
                          {srv.isActive ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{srv.isActive ? 'Aktif' : 'Nonaktif'}</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setErrors({});
                              setEditing(srv);
                            }}
                            aria-label={`Edit layanan ${srv.name}`}
                            className="text-[#154A14] hover:bg-[#EAF1E8] px-2"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleDelete(srv)}
                            aria-label={`Hapus layanan ${srv.name}`}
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
            itemLabel="layanan"
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !saving && setEditing(null)}
        title="Form Layanan Hukum"
        size="md"
        footer={
          <>
            <Button variant="secondary" disabled={saving} onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button disabled={saving} onClick={() => void handleSave()}>
              {saving ? 'Menyimpan...' : 'Simpan Layanan'}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field id="srv-name" label="Nama Layanan" required error={errors.name}>
              <Input
                id="srv-name"
                type="text"
                value={editing.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="srv-category" label="Kategori">
                <Input
                  id="srv-category"
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                />
              </Field>
              <Field id="srv-icon" label="Ikon">
                <Select
                  id="srv-icon"
                  value={editing.iconName}
                  onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                >
                  {AVAILABLE_SERVICE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field
              id="srv-short-desc"
              label="Deskripsi Singkat"
              required
              error={errors.shortDescription}
            >
              <Textarea
                id="srv-short-desc"
                rows={2}
                value={editing.shortDescription}
                aria-invalid={Boolean(errors.shortDescription)}
                onChange={(e) => {
                  setEditing({ ...editing, shortDescription: e.target.value });
                  if (errors.shortDescription) {
                    setErrors((p) => ({ ...p, shortDescription: '' }));
                  }
                }}
              />
            </Field>
            <Field id="srv-full-desc" label="Deskripsi Lengkap">
              <Textarea
                id="srv-full-desc"
                rows={3}
                value={editing.fullDescription}
                onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <Field id="srv-status" label="Status Publikasi">
                <Select
                  id="srv-status"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </Select>
              </Field>
              <label className="flex items-center gap-2.5 min-h-[40px] text-[13.5px] font-medium text-[#1F2421] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#154A14] rounded"
                />
                Tampilkan sebagai layanan aktif
              </label>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- 2. TIM KAMI MANAGER ---------- */
export function AdminTeamManager() {
  const { team, upsertTeamMember, deleteTeamMember } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = team
    .filter(
      (m) =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.role.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => a.order - b.order);

  const openNew = () => {
    setErrors({});
    setEditing({
      id: `team-${Date.now()}`,
      slug: '',
      name: '',
      role: '',
      specialization: '',
      education: '',
      experience: '',
      shortBio: '',
      photoUrl: '',
      isPlaceholder: true,
      status: 'published',
      order: team.length + 1,
    });
  };

  const handleSave = async () => {
    if (!editing || saving || uploadingPhoto) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.name.trim()) nextErrors.name = 'Nama lengkap wajib diisi.';
    if (!editing.role.trim()) nextErrors.role = 'Jabatan wajib diisi.';
    if (!editing.specialization.trim()) {
      nextErrors.specialization = 'Bidang keahlian / spesialisasi wajib diisi.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan data anggota tim...', () =>
        upsertTeamMember({
          ...editing,
          name: editing.name.trim(),
          role: editing.role.trim(),
          specialization: editing.specialization.trim(),
          slug: editing.slug.trim() || slugify(editing.name),
          isPlaceholder: !editing.photoUrl,
        })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan data anggota tim.');
        return;
      }
      setEditing(null);
      toast.success('Data anggota tim berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: TeamMember) => {
    const ok = await confirm({
      title: 'Hapus Anggota Tim?',
      description: `Profil "${member.name}" akan dihapus permanen. Foto profil di server juga akan dibersihkan jika tidak dipakai konten lain.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus anggota tim...', () =>
      deleteTeamMember(member.id)
    );
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus anggota tim.');
      return;
    }
    toast.success(`Anggota "${member.name}" berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Tim & Pengurus"
        description="Kelola profil resmi pengurus, advokat, dan paralegal organisasi beserta foto profil."
        action={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Anggota</span>
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <label htmlFor="team-search" className="sr-only">
          Cari anggota tim
        </label>
        <Search
          className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <Input
          id="team-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau jabatan..."
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Anggota tim tidak ditemukan"
          description="Coba kata kunci lain atau tambahkan anggota baru."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                  <th className="py-3.5 px-4">Anggota</th>
                  <th className="py-3.5 px-4">Jabatan</th>
                  <th className="py-3.5 px-4">Keahlian</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#EEF2EC] border border-[#E3E8E3] shrink-0 flex items-center justify-center">
                          {m.photoUrl ? (
                            <InstitutionalImage
                              src={m.photoUrl}
                              alt={m.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-[#66706A]" aria-hidden="true" />
                          )}
                        </div>
                        <span className="font-medium text-[#1F2421]">{m.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{m.role}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{m.specialization}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone={m.status === 'published' ? 'brand' : 'neutral'}>
                        {m.status === 'published' ? 'Published' : 'Draft'}
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setErrors({});
                            setEditing(m);
                          }}
                          aria-label={`Edit ${m.name}`}
                          className="text-[#154A14] hover:bg-[#EAF1E8] px-2"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleDelete(m)}
                          aria-label={`Hapus ${m.name}`}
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
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !saving && !uploadingPhoto && setEditing(null)}
        title="Data Anggota Tim "
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={saving || uploadingPhoto}
              onClick={() => setEditing(null)}
            >
              Batal
            </Button>
            <Button disabled={saving || uploadingPhoto} onClick={() => void handleSave()}>
              {saving ? 'Menyimpan...' : uploadingPhoto ? 'Mengunggah foto...' : 'Simpan Anggota'}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            {/* <div className="max-w-[240px]"> */}
              <ImageUploader
                id="team-photo"
                label="Foto Profil Anggota"
                value={editing.photoUrl}
                folder="team"
                aspectClass="aspect-[4/5]"
                onUploadingChange={setUploadingPhoto}
                onChange={(url) =>
                  setEditing((prev) =>
                    prev ? { ...prev, photoUrl: url, isPlaceholder: !url } : prev
                  )
                }
              />
              
            {/* </div> */}
            <Field id="team-name" label="Nama Lengkap" required error={errors.name}>
              <Input
                id="team-name"
                type="text"
                value={editing.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="team-role" label="Jabatan" required error={errors.role}>
                <Input
                  id="team-role"
                  type="text"
                  value={editing.role}
                  aria-invalid={Boolean(errors.role)}
                  onChange={(e) => {
                    setEditing({ ...editing, role: e.target.value });
                    if (errors.role) setErrors((p) => ({ ...p, role: '' }));
                  }}
                />
              </Field>
              <Field
                id="team-spec"
                label="Spesialisasi"
                required
                error={errors.specialization}
              >
                <Input
                  id="team-spec"
                  type="text"
                  value={editing.specialization}
                  aria-invalid={Boolean(errors.specialization)}
                  onChange={(e) => {
                    setEditing({ ...editing, specialization: e.target.value });
                    if (errors.specialization) {
                      setErrors((p) => ({ ...p, specialization: '' }));
                    }
                  }}
                />
              </Field>
            </div>
            <Field id="team-edu" label="Pendidikan">
              <Input
                id="team-edu"
                type="text"
                value={editing.education}
                onChange={(e) => setEditing({ ...editing, education: e.target.value })}
              />
            </Field>
            <Field id="team-exp" label="Pengalaman Profesional">
              <Textarea
                id="team-exp"
                rows={2}
                value={editing.experience}
                onChange={(e) => setEditing({ ...editing, experience: e.target.value })}
              />
            </Field>
            <Field id="team-bio" label="Biografi Singkat">
              <Textarea
                id="team-bio"
                rows={2}
                value={editing.shortBio}
                onChange={(e) => setEditing({ ...editing, shortBio: e.target.value })}
              />
            </Field>
            <Field id="team-status" label="Status">
              <Select
                id="team-status"
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as PublishStatus })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- 3. KEGIATAN MANAGER ---------- */
export function AdminActivitiesManager() {
  const { activities, upsertActivity, deleteActivity } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ActivityItem | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = activities.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setErrors({});
    setEditing({
      id: `act-${Date.now()}`,
      slug: '',
      title: '',
      category: 'Penyuluhan Hukum',
      date: new Date().toISOString().slice(0, 10),
      location: 'Tangerang Selatan',
      shortDescription: '',
      fullDescription: '',
      imageUrl: '',
      galleryUrls: [],
      status: 'published',
    });
  };

  const handleSave = async () => {
    if (!editing || saving || uploadingCover) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.title.trim()) nextErrors.title = 'Judul kegiatan wajib diisi.';
    if (!editing.date) nextErrors.date = 'Tanggal kegiatan wajib diisi.';
    if (!editing.location.trim()) nextErrors.location = 'Lokasi kegiatan wajib diisi.';
    if (!editing.imageUrl.trim()) {
      nextErrors.imageUrl = 'Gambar sampul kegiatan wajib diunggah.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error('Lengkapi semua kolom wajib termasuk gambar sampul.');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan dokumentasi kegiatan...', () =>
        upsertActivity({
          ...editing,
          title: editing.title.trim(),
          slug: editing.slug.trim() || slugify(editing.title),
          fullDescription: editing.fullDescription.trim() || editing.shortDescription.trim(),
        })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan dokumentasi kegiatan.');
        return;
      }
      setEditing(null);
      toast.success('Dokumentasi kegiatan berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (act: ActivityItem) => {
    const ok = await confirm({
      title: 'Hapus Kegiatan?',
      description: `Dokumentasi "${act.title}" akan dihapus permanen. File gambar yang tidak dipakai konten lain akan ikut dibersihkan.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus kegiatan...', () => deleteActivity(act.id));
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus kegiatan.');
      return;
    }
    toast.success(`Kegiatan "${act.title}" berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Kegiatan"
        description="Kelola dokumentasi penyuluhan, seminar, dan pengabdian masyarakat lengkap dengan gambar sampul dan galeri."
        action={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Kegiatan</span>
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <label htmlFor="act-search" className="sr-only">
          Cari kegiatan
        </label>
        <Search
          className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <Input
          id="act-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari kegiatan..."
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Kegiatan tidak ditemukan"
          description="Coba kata kunci pencarian lain atau tambahkan dokumentasi kegiatan."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                  <th className="py-3.5 px-4">Kegiatan</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
                {filtered.map((act) => (
                  <tr key={act.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#EEF2EC] border border-[#E3E8E3] shrink-0">
                          <InstitutionalImage
                            src={act.imageUrl}
                            alt={act.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#1F2421] truncate max-w-xs">
                            {act.title}
                          </p>
                          {act.galleryUrls && act.galleryUrls.length > 0 && (
                            <p className="text-[11.5px] text-[#66706A]">
                              +{act.galleryUrls.length} foto galeri
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{act.category}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#525B56] whitespace-nowrap">
                      {formatIndonesianDate(act.date)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone={act.status === 'published' ? 'brand' : 'neutral'}>
                        {act.status === 'published' ? 'Published' : 'Draft'}
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setErrors({});
                            setEditing(act);
                          }}
                          aria-label={`Edit kegiatan ${act.title}`}
                          className="text-[#154A14] hover:bg-[#EAF1E8] px-2"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleDelete(act)}
                          aria-label={`Hapus kegiatan ${act.title}`}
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
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !saving && !uploadingCover && setEditing(null)}
        title="Form Dokumentasi Kegiatan"
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={saving || uploadingCover}
              onClick={() => setEditing(null)}
            >
              Batal
            </Button>
            <Button disabled={saving || uploadingCover} onClick={() => void handleSave()}>
              {saving ? 'Menyimpan...' : uploadingCover ? 'Mengunggah gambar...' : 'Simpan Kegiatan'}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <ImageUploader
              id="act-cover"
              label="Gambar Sampul Kegiatan"
              value={editing.imageUrl}
              folder="activities"
              required
              aspectClass="aspect-[16/9]"
              error={errors.imageUrl}
              onUploadingChange={setUploadingCover}
              onChange={(url) => {
                setEditing((prev) => (prev ? { ...prev, imageUrl: url } : prev));
                if (url && errors.imageUrl) {
                  setErrors((p) => ({ ...p, imageUrl: '' }));
                }
              }}
            />

            <Field id="act-title" label="Judul Kegiatan" required error={errors.title}>
              <Input
                id="act-title"
                type="text"
                value={editing.title}
                aria-invalid={Boolean(errors.title)}
                onChange={(e) => {
                  setEditing({ ...editing, title: e.target.value });
                  if (errors.title) setErrors((p) => ({ ...p, title: '' }));
                }}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="act-cat" label="Kategori">
                <Select
                  id="act-cat"
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ActivityCategory })
                  }
                >
                  <option value="Penyuluhan Hukum">Penyuluhan Hukum</option>
                  <option value="Seminar dan Diskusi">Seminar dan Diskusi</option>
                  <option value="Pendampingan Masyarakat">Pendampingan Masyarakat</option>
                  <option value="Kegiatan Sosial">Kegiatan Sosial</option>
                  <option value="Kegiatan Organisasi">Kegiatan Organisasi</option>
                </Select>
              </Field>
              <Field id="act-date" label="Tanggal" required error={errors.date}>
                <Input
                  id="act-date"
                  type="date"
                  value={editing.date}
                  aria-invalid={Boolean(errors.date)}
                  onChange={(e) => {
                    setEditing({ ...editing, date: e.target.value });
                    if (errors.date) setErrors((p) => ({ ...p, date: '' }));
                  }}
                />
              </Field>
            </div>
            <Field id="act-loc" label="Lokasi" required error={errors.location}>
              <Input
                id="act-loc"
                type="text"
                value={editing.location}
                aria-invalid={Boolean(errors.location)}
                onChange={(e) => {
                  setEditing({ ...editing, location: e.target.value });
                  if (errors.location) setErrors((p) => ({ ...p, location: '' }));
                }}
              />
            </Field>
            <Field id="act-desc" label="Ringkasan">
              <Textarea
                id="act-desc"
                rows={2}
                value={editing.shortDescription}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              />
            </Field>
            <Field id="act-full-desc" label="Deskripsi Lengkap">
              <Textarea
                id="act-full-desc"
                rows={3}
                value={editing.fullDescription}
                onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              />
            </Field>

            <GalleryImageUploader
              id="act-gallery"
              label="Galeri Foto Tambahan"
              urls={editing.galleryUrls || []}
              folder="activities"
              maxImages={8}
              onChange={(galleryUrls) =>
                setEditing((prev) => (prev ? { ...prev, galleryUrls } : prev))
              }
            />

            <Field id="act-status" label="Status">
              <Select
                id="act-status"
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as PublishStatus })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- 4. ARTIKEL & BERITA MANAGER ---------- */
export function AdminArticlesManager() {
  const { articles, articleCategories, upsertArticle, deleteArticle } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Semua');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ArticleItem | null>(null);
  const [bodyDraft, setBodyDraft] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = articles.filter((a) => {
    if (catFilter !== 'Semua' && a.category !== catFilter) return false;
    if (!search.trim()) return true;
    return a.title.toLowerCase().includes(search.toLowerCase());
  });

  const paginated = paginateItems(filtered, page, 6);

  const openEditor = (article?: ArticleItem) => {
    setErrors({});
    if (article) {
      setEditing(article);
      setBodyDraft(
        article.sections.map((s) => `## ${s.heading}\n${s.paragraphs.join('\n\n')}`).join('\n\n')
      );
    } else {
      setEditing({
        id: `art-${Date.now()}`,
        slug: '',
        title: '',
        category: articleCategories[0]?.name || 'Edukasi Hukum',
        author: 'Tim Redaksi LBH Ansor Tangsel',
        publishedAt: new Date().toISOString().slice(0, 10),
        readTimeMinutes: 4,
        summary: '',
        imageUrl: '',
        sections: [],
        views: 1,
        status: 'published',
      });
      setBodyDraft('## Pokok Pembahasan\nTuliskan isi artikel edukasi hukum di sini.');
    }
  };

  const handleSave = async () => {
    if (!editing || saving || uploadingCover) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.title.trim()) nextErrors.title = 'Judul artikel wajib diisi.';
    if (!editing.category.trim()) nextErrors.category = 'Kategori wajib dipilih.';
    if (!editing.author.trim()) nextErrors.author = 'Nama penulis wajib diisi.';
    if (!editing.publishedAt) nextErrors.publishedAt = 'Tanggal publikasi wajib diisi.';
    if (!editing.summary.trim()) nextErrors.summary = 'Ringkasan artikel wajib diisi.';
    if (!bodyDraft.trim()) nextErrors.body = 'Konten artikel wajib diisi.';
    if (!editing.imageUrl.trim()) {
      nextErrors.imageUrl = 'Gambar unggulan (thumbnail) wajib diunggah.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error('Lengkapi semua kolom wajib termasuk gambar unggulan.');
      return;
    }

    const chunks = bodyDraft.split(/^##\s+/m).filter(Boolean);
    const sections = chunks.map((chunk, idx) => {
      const lines = chunk.split('\n');
      const heading = lines[0]?.trim() || `Bagian ${idx + 1}`;
      const paragraphs = lines
        .slice(1)
        .join('\n')
        .split('\n\n')
        .map((p) => p.trim())
        .filter(Boolean);
      return {
        id: `sec-${idx + 1}`,
        heading,
        paragraphs: paragraphs.length > 0 ? paragraphs : [editing.summary],
      };
    });

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan artikel...', () =>
        upsertArticle({
          ...editing,
          title: editing.title.trim(),
          slug: editing.slug.trim() || slugify(editing.title),
          sections,
        })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan artikel.');
        return;
      }
      setEditing(null);
      toast.success('Artikel berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (art: ArticleItem) => {
    const isNews = art.category.toLowerCase().includes('berita');
    const kind = isNews ? 'Berita' : 'Artikel';
    const ok = await confirm({
      title: `Hapus ${kind}?`,
      description: `${kind} "${art.title}" akan dihapus permanen. Gambar unggulan di server juga akan dibersihkan jika tidak digunakan konten lain.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading(`Menghapus ${kind.toLowerCase()}...`, () =>
      deleteArticle(art.id)
    );
    if (!res.ok) {
      toast.error(res.error || `Gagal menghapus ${kind.toLowerCase()}.`);
      return;
    }
    toast.success(`${kind} berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Artikel & Berita"
        description="Buat, sunting, unggah gambar unggulan, dan terbitkan artikel edukasi hukum maupun berita."
        action={
          <Button onClick={() => openEditor()}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tulis Artikel</span>
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <label htmlFor="art-search" className="sr-only">
            Cari judul artikel
          </label>
          <Search
            className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            id="art-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari judul artikel..."
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter kategori artikel"
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-52"
        >
          <option value="Semua">Semua Kategori</option>
          {articleCategories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      {paginated.items.length === 0 ? (
        <EmptyState
          title="Artikel tidak ditemukan"
          description="Coba kata kunci atau kategori lain."
        />
      ) : (
        <>
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                    <th className="py-3.5 px-4">Artikel / Berita</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Tanggal</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
                  {paginated.items.map((art) => (
                    <tr key={art.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#EEF2EC] border border-[#E3E8E3] shrink-0">
                            <InstitutionalImage
                              src={art.imageUrl}
                              alt={art.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="font-medium text-[#1F2421] line-clamp-2 max-w-sm">
                            {art.title}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{art.category}</td>
                      <td className="py-3.5 px-4 text-[13px] text-[#525B56] whitespace-nowrap">
                        {formatIndonesianDate(art.publishedAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge tone={art.status === 'published' ? 'brand' : 'neutral'}>
                          {art.status === 'published' ? 'Published' : 'Draft'}
                        </StatusBadge>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditor(art)}
                            aria-label={`Edit artikel ${art.title}`}
                            className="text-[#154A14] hover:bg-[#EAF1E8] px-2"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleDelete(art)}
                            aria-label={`Hapus artikel ${art.title}`}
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
            itemLabel="artikel"
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !saving && !uploadingCover && setEditing(null)}
        title="Editor Artikel & Berita"
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={saving || uploadingCover}
              onClick={() => setEditing(null)}
            >
              Batal
            </Button>
            <Button disabled={saving || uploadingCover} onClick={() => void handleSave()}>
              {saving ? 'Menyimpan...' : uploadingCover ? 'Mengunggah gambar...' : 'Simpan Artikel'}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <ImageUploader
              id="art-cover"
              label="Gambar Unggulan / Thumbnail"
              value={editing.imageUrl}
              folder="articles"
              required
              aspectClass="aspect-[16/9]"
              error={errors.imageUrl}
              onUploadingChange={setUploadingCover}
              onChange={(url) => {
                setEditing((prev) => (prev ? { ...prev, imageUrl: url } : prev));
                if (url && errors.imageUrl) {
                  setErrors((p) => ({ ...p, imageUrl: '' }));
                }
              }}
            />

            <Field id="art-title" label="Judul Artikel" required error={errors.title}>
              <Input
                id="art-title"
                type="text"
                value={editing.title}
                aria-invalid={Boolean(errors.title)}
                onChange={(e) => {
                  setEditing({ ...editing, title: e.target.value });
                  if (errors.title) setErrors((p) => ({ ...p, title: '' }));
                }}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="art-cat" label="Kategori" required error={errors.category}>
                <Select
                  id="art-cat"
                  value={editing.category}
                  aria-invalid={Boolean(errors.category)}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                >
                  {articleCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="art-author" label="Penulis" required error={errors.author}>
                <Input
                  id="art-author"
                  type="text"
                  value={editing.author}
                  aria-invalid={Boolean(errors.author)}
                  onChange={(e) => {
                    setEditing({ ...editing, author: e.target.value });
                    if (errors.author) setErrors((p) => ({ ...p, author: '' }));
                  }}
                />
              </Field>
              <Field id="art-date" label="Tanggal Publikasi" required error={errors.publishedAt}>
                <Input
                  id="art-date"
                  type="date"
                  value={editing.publishedAt}
                  aria-invalid={Boolean(errors.publishedAt)}
                  onChange={(e) => {
                    setEditing({ ...editing, publishedAt: e.target.value });
                    if (errors.publishedAt) setErrors((p) => ({ ...p, publishedAt: '' }));
                  }}
                />
              </Field>
              <Field id="art-status" label="Status">
                <Select
                  id="art-status"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </Select>
              </Field>
            </div>
            <Field id="art-summary" label="Ringkasan" required error={errors.summary}>
              <Textarea
                id="art-summary"
                rows={2}
                value={editing.summary}
                aria-invalid={Boolean(errors.summary)}
                onChange={(e) => {
                  setEditing({ ...editing, summary: e.target.value });
                  if (errors.summary) setErrors((p) => ({ ...p, summary: '' }));
                }}
              />
            </Field>
            <Field
              id="art-body"
              label="Konten Artikel"
              required
              error={errors.body}
              helper='Gunakan awalan "## Judul Bagian" untuk membuat subjudul.'
            >
              <Textarea
                id="art-body"
                rows={7}
                value={bodyDraft}
                aria-invalid={Boolean(errors.body)}
                onChange={(e) => {
                  setBodyDraft(e.target.value);
                  if (errors.body) setErrors((p) => ({ ...p, body: '' }));
                }}
                className="font-mono text-[13px]"
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- 5. KATEGORI ARTIKEL MANAGER ---------- */
export function AdminArticleCategoriesManager() {
  const { articleCategories, upsertArticleCategory, deleteArticleCategory } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingItem, setEditingItem] = useState<ArticleCategory | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (saving) return;
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const res = await withLoading(
        editingItem ? 'Memperbarui kategori...' : 'Menyimpan kategori...',
        () =>
          upsertArticleCategory({
            id: editingItem ? editingItem.id : `cat-${Date.now()}`,
            name: name.trim(),
            slug: slugify(name),
            description: description.trim() || 'Kategori publikasi artikel hukum.',
          })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan kategori artikel.');
        return;
      }
      toast.success(
        editingItem ? 'Kategori berhasil diperbarui.' : 'Kategori baru berhasil ditambahkan.'
      );
      setName('');
      setDescription('');
      setEditingItem(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: ArticleCategory) => {
    const ok = await confirm({
      title: 'Hapus Kategori Artikel?',
      description: `Kategori "${cat.name}" akan dihapus dari daftar taksonomi artikel.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus kategori...', () =>
      deleteArticleCategory(cat.id)
    );
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus kategori.');
      return;
    }
    if (editingItem?.id === cat.id) {
      setEditingItem(null);
      setName('');
      setDescription('');
    }
    toast.success(`Kategori "${cat.name}" berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategori Artikel"
        description="Kelola taksonomi topik artikel dan berita organisasi."
      />

      <Card className="space-y-4">
        <h2 className="type-card text-[#1F2421]">
          {editingItem ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field id="cat-name" label="Nama Kategori" required error={error}>
            <Input
              id="cat-name"
              type="text"
              value={name}
              aria-invalid={Boolean(error)}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: Hukum Ketenagakerjaan"
            />
          </Field>
          <Field id="cat-desc" label="Deskripsi Singkat">
            <Input
              id="cat-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat kategori"
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={saving} onClick={() => void handleCreate()}>
            {saving
              ? 'Menyimpan...'
              : editingItem
                ? 'Perbarui Kategori'
                : 'Simpan Kategori'}
          </Button>
          {editingItem && (
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => {
                setEditingItem(null);
                setName('');
                setDescription('');
                setError('');
              }}
            >
              Batal
            </Button>
          )}
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                <th className="py-3.5 px-4">Nama Kategori</th>
                <th className="py-3.5 px-4">Slug</th>
                <th className="py-3.5 px-4">Deskripsi</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
              {articleCategories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-[#1F2421]">{cat.name}</td>
                  <td className="py-3.5 px-4 font-mono-tabular text-[12.5px] text-[#525B56]">
                    {cat.slug}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{cat.description}</td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit kategori ${cat.name}`}
                        onClick={() => {
                          setError('');
                          setEditingItem(cat);
                          setName(cat.name);
                          setDescription(cat.description);
                        }}
                        className="text-[#154A14] hover:bg-[#EAF1E8] px-2"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Hapus kategori ${cat.name}`}
                        onClick={() => void handleDelete(cat)}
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
    </div>
  );
}
