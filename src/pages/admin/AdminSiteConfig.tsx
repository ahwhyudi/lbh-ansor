import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Check,
  Edit3,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { InstitutionalImage } from '../../components/common/InstitutionalImage';
import { useCms } from '../../context/CmsContext';
import { useInteraction } from '../../context/InteractionContext';
import type { AdminUser, MediaAsset } from '../../types/cms';
import {
  extractFileNameFromUrl,
  formatFileSize,
  validateClientImageFile,
} from '../../utils/mediaValidation';
import { formatIndonesianDate } from '../../utils/validation';
import { ImageUploader } from '../../components/ui/imageUpLoader';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  Textarea,
  cx,
} from '../../components/ui';

/* ---------- 1. PROFIL ORGANISASI ---------- */
export function AdminProfileManager() {
  const { profile, updateProfile } = useCms();
  const { withLoading, toast } = useInteraction();
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSave = async () => {
    if (saving) return;
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Nama organisasi wajib diisi.';
    if (!form.shortDescription.trim()) {
      nextErrors.shortDescription = 'Deskripsi singkat wajib diisi.';
    }
    if (!form.vision.trim()) nextErrors.vision = 'Visi organisasi wajib diisi.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error('Periksa kembali kolom yang wajib diisi.');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan profil organisasi...', () =>
        updateProfile(form)
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan profil organisasi.');
        return;
      }
      toast.success('Profil organisasi berhasil diperbarui.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil Organisasi"
        description="Perbarui sejarah, profil, visi, misi, dan komitmen resmi LBH Ansor Tangerang Selatan."
      />

      <Card className="space-y-4">
        <Field id="prof-name" label="Nama Organisasi" required error={errors.name}>
          <Input
            id="prof-name"
            type="text"
            value={form.name}
            aria-invalid={Boolean(errors.name)}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              if (errors.name) setErrors((p) => ({ ...p, name: '' }));
            }}
          />
        </Field>
        <Field
          id="prof-short"
          label="Deskripsi Singkat (Footer)"
          required
          error={errors.shortDescription}
        >
          <Textarea
            id="prof-short"
            rows={2}
            value={form.shortDescription}
            aria-invalid={Boolean(errors.shortDescription)}
            onChange={(e) => {
              setForm({ ...form, shortDescription: e.target.value });
              if (errors.shortDescription) {
                setErrors((p) => ({ ...p, shortDescription: '' }));
              }
            }}
          />
        </Field>
        <Field id="prof-history" label="Sejarah Organisasi">
          <Textarea
            id="prof-history"
            rows={3}
            value={form.historyContent}
            onChange={(e) => setForm({ ...form, historyContent: e.target.value })}
          />
        </Field>
        <Field id="prof-vision" label="Visi Organisasi" required error={errors.vision}>
          <Textarea
            id="prof-vision"
            rows={2}
            value={form.vision}
            aria-invalid={Boolean(errors.vision)}
            onChange={(e) => {
              setForm({ ...form, vision: e.target.value });
              if (errors.vision) setErrors((p) => ({ ...p, vision: '' }));
            }}
          />
        </Field>
        <Field
          id="prof-missions"
          label="Misi Organisasi"
          helper="Tuliskan satu poin misi per baris."
        >
          <Textarea
            id="prof-missions"
            rows={4}
            value={form.missions.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                missions: e.target.value.split('\n').filter((m) => m.trim().length > 0),
              })
            }
          />
        </Field>
        <Field id="prof-commitment" label="Komitmen terhadap Masyarakat">
          <Textarea
            id="prof-commitment"
            rows={3}
            value={form.communityCommitment}
            onChange={(e) => setForm({ ...form, communityCommitment: e.target.value })}
          />
        </Field>

        <div className="pt-4 border-t border-[#E3E8E3] flex flex-wrap items-center gap-3">
          <Button disabled={saving} onClick={() => void handleSave()}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Profil Organisasi'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* ---------- 2. MEDIA / GALERI ---------- */
interface UploadQueueItem {
  id: string;
  name: string;
  progress: number;
  error?: string;
}

const MEDIA_CATEGORIES = ['Kegiatan', 'Konsultasi', 'Artikel', 'Organisasi'];

export function AdminMediaManager() {
  const { media, uploadImage, addMediaAsset, updateMediaAsset, deleteMediaAsset } = useCms();
  const { withLoading, confirm, toast } = useInteraction();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadCategory, setUploadCategory] = useState('Kegiatan');
  const [uploadTitlePrefix, setUploadTitlePrefix] = useState('');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [editUploading, setEditUploading] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const filterCategoryOptions = useMemo(
    () => Array.from(new Set([...MEDIA_CATEGORIES, ...media.map((m) => m.category)])),
    [media]
  );

  const filteredMedia = useMemo(() => {
    if (filterCategory === 'Semua') return media;
    return media.filter((m) => m.category === filterCategory);
  }, [media, filterCategory]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || uploading) return;
    const files = Array.from(fileList);
    setUploading(true);

    let successCount = 0;
    const nextQueue: UploadQueueItem[] = files.map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      name: file.name,
      progress: 0,
    }));
    setUploadQueue(nextQueue);

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const queueId = nextQueue[i].id;

        const check = validateClientImageFile(file);
        if (!check.ok) {
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === queueId ? { ...item, progress: 0, error: check.message } : item
            )
          );
          toast.error(`${file.name}: ${check.message}`, 'File Ditolak');
          continue;
        }

        const uploadRes = await uploadImage(file, 'media', (pct) => {
          setUploadQueue((prev) =>
            prev.map((item) => (item.id === queueId ? { ...item, progress: pct } : item))
          );
        });

        if (!uploadRes.ok || !uploadRes.data) {
          const msg = uploadRes.error || 'Gagal mengunggah gambar.';
          setUploadQueue((prev) =>
            prev.map((item) => (item.id === queueId ? { ...item, error: msg } : item))
          );
          toast.error(`${file.name}: ${msg}`, 'Unggah Gagal');
          continue;
        }

        const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const title = uploadTitlePrefix.trim()
          ? files.length > 1
            ? `${uploadTitlePrefix.trim()} ${i + 1}`
            : uploadTitlePrefix.trim()
          : baseName || 'Dokumentasi LBH Ansor';

        const saveRes = await addMediaAsset({
          id: `med-${Date.now()}-${i}`,
          title,
          url: uploadRes.data.url,
          category: uploadCategory,
          uploadedAt: uploadRes.data.uploadedAt,
          caption: title,
          fileName: uploadRes.data.originalName,
          fileSize: uploadRes.data.size,
          mimeType: uploadRes.data.mimeType,
        });

        if (!saveRes.ok) {
          const msg = saveRes.error || 'Gagal menyimpan data media.';
          setUploadQueue((prev) =>
            prev.map((item) => (item.id === queueId ? { ...item, error: msg } : item))
          );
          toast.error(msg);
          continue;
        }

        successCount += 1;
        setUploadQueue((prev) =>
          prev.map((item) => (item.id === queueId ? { ...item, progress: 100 } : item))
        );
      }

      if (successCount > 0) {
        setUploadTitlePrefix('');
        toast.success(`${successCount} gambar berhasil diunggah ke galeri.`);
        window.setTimeout(() => {
          setUploadQueue((prev) => prev.filter((item) => Boolean(item.error)));
        }, 1200);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleUploadFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleUploadFiles(e.target.files);
  };

  const handleSaveEdit = async () => {
    if (!editing || savingEdit || editUploading) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.title.trim()) nextErrors.title = 'Judul dokumentasi wajib diisi.';
    if (!editing.url.trim()) nextErrors.url = 'Silakan unggah gambar terlebih dahulu.';

    if (Object.keys(nextErrors).length > 0) {
      setEditErrors(nextErrors);
      return;
    }

    setEditErrors({});
    setSavingEdit(true);
    try {
      const res = await withLoading('Menyimpan perubahan media...', () =>
        updateMediaAsset({
          ...editing,
          title: editing.title.trim(),
          caption: (editing.caption || editing.title).trim(),
        })
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal memperbarui media.');
        return;
      }
      setEditing(null);
      toast.success('Data media berhasil diperbarui.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    const ok = await confirm({
      title: 'Hapus Media dari Galeri?',
      description: `Dokumentasi "${asset.title}" akan dihapus. File gambar di server juga akan dibersihkan jika tidak dipakai oleh konten lain.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    const res = await withLoading('Menghapus media...', () => deleteMediaAsset(asset.id));
    if (!res.ok) {
      toast.error(res.error || 'Gagal menghapus media.');
      return;
    }
    toast.success('Media berhasil dihapus.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media & Galeri"
        description="Unggah dokumentasi foto langsung dari perangkat Anda (JPG, JPEG, PNG, atau WebP, maks. 5 MB per gambar)."
      />

      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="type-card text-[#1F2421]">Unggah Gambar Baru</h2>
          <span className="text-[12.5px] text-[#66706A]">
            Mendukung unggah banyak file sekaligus
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field id="med-title" label="Judul Dokumentasi (Opsional)">
            <Input
              id="med-title"
              type="text"
              value={uploadTitlePrefix}
              onChange={(e) => setUploadTitlePrefix(e.target.value)}
              placeholder="Kosongkan untuk memakai nama file"
            />
          </Field>
          <Field id="med-cat" label="Kategori">
            <Select
              id="med-cat"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
            >
              {MEDIA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <input
          ref={fileInputRef}
          id="med-file-input"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="sr-only"
        />

        <div
          role="button"
          tabIndex={uploading ? -1 : 0}
          onClick={() => !uploading && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!uploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cx(
            'rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer flex flex-col items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154A14]',
            isDragging
              ? 'border-[#154A14] bg-[#EAF1E8]'
              : 'border-[#CBD3CB] bg-[#F7F9F6] hover:border-[#154A14]/60 hover:bg-[#EAF1E8]/50',
            uploading && 'opacity-70 pointer-events-none'
          )}
        >
          <span className="w-12 h-12 rounded-xl bg-white border border-[#E3E8E3] text-[#154A14] flex items-center justify-center">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="w-6 h-6" aria-hidden="true" />
            )}
          </span>
          <div className="space-y-1">
            <p className="text-[14px] font-semibold text-[#1F2421]">
              {uploading
                ? 'Sedang mengunggah gambar...'
                : 'Seret gambar ke sini atau klik untuk memilih dari perangkat'}
            </p>
            <p className="text-[12.5px] text-[#66706A]">
              Format JPG, JPEG, PNG, atau WebP • Maksimal 5 MB per file
            </p>
          </div>
          {!uploading && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#154A14] text-white text-[13px] font-medium">
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Pilih Gambar</span>
            </span>
          )}
        </div>

        {uploadQueue.length > 0 && (
          <div className="space-y-2 pt-2">
            {uploadQueue.map((item) => (
              <div
                key={item.id}
                className={cx(
                  'rounded-lg border px-3.5 py-2.5 text-[12.5px] space-y-1.5',
                  item.error
                    ? 'border-[#F5C2C2] bg-[#FEF1F1] text-[#991B1B]'
                    : 'border-[#E3E8E3] bg-[#F7F9F6] text-[#1F2421]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{item.name}</span>
                  <span className="shrink-0 tabular-nums font-medium">
                    {item.error ? 'Gagal' : `${item.progress}%`}
                  </span>
                </div>
                {item.error ? (
                  <p className="text-[12px]">{item.error}</p>
                ) : (
                  <div className="h-1.5 rounded-full bg-[#DCE4DA] overflow-hidden">
                    <div
                      className="h-full bg-[#154A14] transition-all duration-150"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13.5px] text-[#525B56]">
          Menampilkan <strong className="text-[#1F2421]">{filteredMedia.length}</strong> dokumentasi
        </p>
        <Select
          aria-label="Filter kategori media"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="w-full sm:w-48"
        >
          <option value="Semua">Semua Kategori</option>
          {filterCategoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>
      </div>

      {filteredMedia.length === 0 ? (
        <EmptyState
          title="Belum ada gambar di galeri"
          description="Unggah foto dokumentasi pertama Anda melalui area unggah di atas."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMedia.map((asset) => {
            const displayFile = asset.fileName || extractFileNameFromUrl(asset.url);
            return (
              <Card key={asset.id} padding="none" className="overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#F7F9F6] border-b border-[#E3E8E3]">
                  <InstitutionalImage
                    src={asset.url}
                    alt={asset.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-[#154A14]">
                        {asset.category}
                      </span>
                      <span className="text-[11.5px] text-[#66706A]">
                        {formatIndonesianDate(asset.uploadedAt)}
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#1F2421] truncate">
                      {asset.title}
                    </p>
                    <p className="text-[12px] text-[#66706A] truncate">
                      {displayFile}
                      {typeof asset.fileSize === 'number' && asset.fileSize > 0
                        ? ` • ${formatFileSize(asset.fileSize)}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-[#E3E8E3]">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditErrors({});
                        setEditing(asset);
                      }}
                      aria-label={`Edit ${asset.title}`}
                      className="text-[#154A14] hover:bg-[#EAF1E8] px-2.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit / Ganti</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleDelete(asset)}
                      aria-label={`Hapus ${asset.title}`}
                      className="text-[#525B56] hover:text-[#991B1B] hover:bg-[#FEF1F1] px-2"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !savingEdit && !editUploading && setEditing(null)}
        title="Edit & Ganti Gambar Media"
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={savingEdit || editUploading}
              onClick={() => setEditing(null)}
            >
              Batal
            </Button>
            <Button
              disabled={savingEdit || editUploading}
              onClick={() => void handleSaveEdit()}
            >
              {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <ImageUploader
              id="edit-med-image"
              label="File Gambar"
              value={editing.url}
              folder="media"
              required
              aspectClass="aspect-[4/3]"
              error={editErrors.url}
              onUploadingChange={setEditUploading}
              onChange={(url, meta) => {
                setEditing((prev) =>
                  prev
                    ? {
                        ...prev,
                        url,
                        fileName: meta?.originalName ?? (url ? prev.fileName : undefined),
                        fileSize: meta?.size ?? (url ? prev.fileSize : undefined),
                        mimeType: meta?.mimeType ?? (url ? prev.mimeType : undefined),
                        uploadedAt: meta?.uploadedAt ?? prev.uploadedAt,
                      }
                    : prev
                );
                if (url && editErrors.url) {
                  setEditErrors((p) => ({ ...p, url: '' }));
                }
              }}
            />
            <Field id="edit-med-title" label="Judul Dokumentasi" required error={editErrors.title}>
              <Input
                id="edit-med-title"
                type="text"
                value={editing.title}
                aria-invalid={Boolean(editErrors.title)}
                onChange={(e) => {
                  setEditing({ ...editing, title: e.target.value });
                  if (editErrors.title) setEditErrors((p) => ({ ...p, title: '' }));
                }}
              />
            </Field>
            <Field id="edit-med-cat" label="Kategori">
              <Select
                id="edit-med-cat"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              >
                {MEDIA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="edit-med-caption" label="Keterangan (Opsional)">
              <Textarea
                id="edit-med-caption"
                rows={2}
                value={editing.caption || ''}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- 3. KONTAK & INFORMASI ---------- */
export function AdminContactManager() {
  const { contact, updateContact } = useCms();
  const { withLoading, toast } = useInteraction();
  const [form, setForm] = useState(contact);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(contact);
  }, [contact]);

  const handleSave = async () => {
    if (saving) return;
    const nextErrors: Record<string, string> = {};
    if (!form.address.trim()) nextErrors.address = 'Alamat kantor wajib diisi.';
    if (!form.whatsappNumber.trim()) {
      nextErrors.whatsappNumber = 'Nomor WhatsApp wajib diisi.';
    } else if (!/^\d{9,16}$/.test(form.whatsappNumber.replace(/\D/g, ''))) {
      nextErrors.whatsappNumber = 'Nomor WhatsApp harus berisi 9–16 digit angka.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email resmi wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Format email tidak valid.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error('Periksa kembali informasi kontak Anda.');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan informasi kontak...', () =>
        updateContact(form)
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan informasi kontak.');
        return;
      }
      toast.success('Informasi kontak berhasil diperbarui.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kontak & Informasi Sekretariat"
        description="Perubahan pada formulir ini langsung tampil di halaman Kontak dan Footer website."
      />

      <Card className="space-y-4">
        <Field id="ct-address" label="Alamat Lengkap Kantor" required error={errors.address}>
          <Input
            id="ct-address"
            type="text"
            value={form.address}
            aria-invalid={Boolean(errors.address)}
            onChange={(e) => {
              setForm({ ...form, address: e.target.value });
              if (errors.address) setErrors((p) => ({ ...p, address: '' }));
            }}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            id="ct-wa-num"
            label="Nomor WhatsApp (Format 628...)"
            required
            error={errors.whatsappNumber}
          >
            <Input
              id="ct-wa-num"
              type="text"
              value={form.whatsappNumber}
              aria-invalid={Boolean(errors.whatsappNumber)}
              onChange={(e) => {
                setForm({ ...form, whatsappNumber: e.target.value });
                if (errors.whatsappNumber) {
                  setErrors((p) => ({ ...p, whatsappNumber: '' }));
                }
              }}
            />
          </Field>
          <Field id="ct-wa-display" label="Tampilan Nomor WhatsApp">
            <Input
              id="ct-wa-display"
              type="text"
              value={form.whatsappDisplay}
              onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field id="ct-email" label="Email Resmi" required error={errors.email}>
            <Input
              id="ct-email"
              type="email"
              value={form.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (errors.email) setErrors((p) => ({ ...p, email: '' }));
              }}
            />
          </Field>
          <Field id="ct-lat" label="Latitude Peta">
            <Input
              id="ct-lat"
              type="number"
              step="0.0001"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
            />
          </Field>
          <Field id="ct-lng" label="Longitude Peta">
            <Input
              id="ct-lng"
              type="number"
              step="0.0001"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
            />
          </Field>
        </div>
        <Field
          id="ct-hours"
          label="Jam Operasional"
          helper="Tuliskan satu jadwal per baris."
        >
          <Textarea
            id="ct-hours"
            rows={3}
            value={form.operationalHours.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                operationalHours: e.target.value.split('\n').filter((l) => l.trim().length > 0),
              })
            }
          />
        </Field>
        <div className="pt-4 border-t border-[#E3E8E3] flex flex-wrap items-center gap-3">
          <Button disabled={saving} onClick={() => void handleSave()}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Informasi Kontak'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* ---------- 4. PENGATURAN WEBSITE ---------- */
export function AdminSettingsManager() {
  const { settings, updateSettings, resetDemoData } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async () => {
    if (saving) return;
    if (!form.siteTitle.trim()) {
      setErrors({ siteTitle: 'Judul website (SEO Title) wajib diisi.' });
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const res = await withLoading('Menyimpan pengaturan website...', () =>
        updateSettings(form)
      );
      if (!res.ok) {
        toast.error(res.error || 'Gagal menyimpan pengaturan website.');
        return;
      }
      toast.success('Pengaturan website berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Reset Data Demo ke Awal?',
      description:
        'Seluruh perubahan konten saat ini akan dikembalikan ke data contoh awal. Akun administrator Anda tetap aman.',
      confirmLabel: 'Ya, Reset Data',
      cancelLabel: 'Batal',
      tone: 'warning',
    });
    if (!ok) return;

    const res = await withLoading('Mereset data demo...', () => resetDemoData());
    if (res.ok) {
      toast.success('Data demo berhasil dikembalikan ke awal.');
    } else {
      toast.error(res.error || 'Gagal mereset data demo.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Website & Integrasi Laravel"
        description="Atur teks beranda, metadata SEO, serta konfigurasi titik integrasi API backend Laravel."
      />

      <Card className="space-y-4">
        <Field
          id="set-title"
          label="Judul Website (SEO Title)"
          required
          error={errors.siteTitle}
        >
          <Input
            id="set-title"
            type="text"
            value={form.siteTitle}
            aria-invalid={Boolean(errors.siteTitle)}
            onChange={(e) => {
              setForm({ ...form, siteTitle: e.target.value });
              if (errors.siteTitle) setErrors({});
            }}
          />
        </Field>
        <Field id="set-headline" label="Headline Hero Beranda">
          <Input
            id="set-headline"
            type="text"
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
          />
        </Field>
        <Field id="set-subheadline" label="Subheadline Hero Beranda">
          <Textarea
            id="set-subheadline"
            rows={2}
            value={form.heroSubheadline}
            onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
          />
        </Field>
        <Field id="set-api-url" label="Base URL API Backend Laravel">
          <Input
            id="set-api-url"
            type="text"
            value={form.laravelApiBaseUrl}
            onChange={(e) => setForm({ ...form, laravelApiBaseUrl: e.target.value })}
            className="font-mono text-[13px]"
          />
        </Field>

        <div className="pt-4 border-t border-[#E3E8E3] flex flex-wrap items-center justify-between gap-4">
          <Button disabled={saving} onClick={() => void handleSave()}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </Button>

          <Button variant="danger" onClick={() => void handleReset()}>
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Data DEMO ke Awal</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* ---------- 5. USER MANAGEMENT ---------- */
export function AdminUsersManager() {
  const { users, upsertUser, deleteUser } = useCms();
  const { withLoading, confirm, toast } = useInteraction();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('Editor Konten');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleAdd = async () => {
    if (submitting) return;
    setFeedback(null);

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Nama lengkap wajib diisi.';
    if (!email.trim()) {
      nextErrors.email = 'Email admin wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Format email tidak valid.';
    }
    if (password.length < 10) {
      nextErrors.password = 'Kata sandi minimal 10 karakter.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await withLoading('Menambahkan pengguna admin...', () =>
        upsertUser({
          id: `usr-${Date.now()}`,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          role,
          status: 'Aktif',
          lastLogin: '-',
          password,
        })
      );
      if (!result.ok) {
        const msg = result.error || 'Gagal menambahkan pengguna.';
        setFeedback({ ok: false, text: msg });
        toast.error(msg);
        return;
      }
      setName('');
      setEmail('');
      setPassword('');
      setFeedback({ ok: true, text: 'Akun pengguna admin berhasil ditambahkan.' });
      toast.success('Akun pengguna admin berhasil ditambahkan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    const ok = await confirm({
      title: 'Hapus Pengguna Admin?',
      description: `Akun "${user.name}" (${user.email}) akan dihapus dan tidak dapat lagi mengakses panel CMS.`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
    });
    if (!ok) return;

    setFeedback(null);
    const result = await withLoading('Menghapus pengguna...', () => deleteUser(user.id));
    if (!result.ok) {
      const msg = result.error || 'Gagal menghapus pengguna.';
      setFeedback({ ok: false, text: msg });
      toast.error(msg);
      return;
    }
    toast.success(`Pengguna "${user.name}" berhasil dihapus.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Pengaturan hak akses administrator, editor publikasi, dan petugas penerima konsultasi."
      />

      <Card className="space-y-4">
        <h2 className="type-card text-[#1F2421]">Tambah Pengguna Admin</h2>
        {feedback && (
          <Alert tone={feedback.ok ? 'success' : 'error'}>{feedback.text}</Alert>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field id="usr-name" label="Nama Lengkap" required error={fieldErrors.name}>
            <Input
              id="usr-name"
              type="text"
              value={name}
              aria-invalid={Boolean(fieldErrors.name)}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="Nama lengkap"
            />
          </Field>
          <Field id="usr-email" label="Email Admin" required error={fieldErrors.email}>
            <Input
              id="usr-email"
              type="email"
              value={email}
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="admin@domain.or.id"
            />
          </Field>
          <Field id="usr-password" label="Kata Sandi" required error={fieldErrors.password}>
            <Input
              id="usr-password"
              type="password"
              minLength={10}
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              placeholder="Min. 10 karakter"
            />
          </Field>
          <Field id="usr-role" label="Peran">
            <Select
              id="usr-role"
              value={role}
              onChange={(e) => setRole(e.target.value as AdminUser['role'])}
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Editor Konten">Editor Konten</option>
              <option value="Petugas Konsultasi">Petugas Konsultasi</option>
            </Select>
          </Field>
        </div>
        <div>
          <Button disabled={submitting} onClick={() => void handleAdd()}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Menyimpan...' : 'Tambah Pengguna'}</span>
          </Button>
        </div>
      </Card>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {users.map((u) => (
          <Card key={u.id} padding="sm" className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-[14.5px] font-semibold text-[#1F2421] truncate">{u.name}</p>
              <p className="text-[13px] text-[#525B56] break-all">{u.email}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <StatusBadge tone="brand">{u.role}</StatusBadge>
                <StatusBadge tone={u.status === 'Aktif' ? 'success' : 'neutral'}>
                  {u.status}
                </StatusBadge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleDelete(u)}
              aria-label={`Hapus pengguna ${u.name}`}
              className="text-[#525B56] hover:text-[#991B1B] hover:bg-[#FEF1F1] px-2 shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Card>
        ))}
      </div>

      {/* Desktop Table */}
      <Card padding="none" className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F6] border-b border-[#E3E8E3] text-[12.5px] font-semibold text-[#525B56]">
                <th className="py-3.5 px-4">Nama</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Peran</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8E3] text-[14px]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F9F6]/70 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-[#1F2421]">{u.name}</td>
                  <td className="py-3.5 px-4 text-[13px] text-[#525B56]">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge tone="brand">{u.role}</StatusBadge>
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge tone={u.status === 'Aktif' ? 'success' : 'neutral'}>
                      {u.status}
                    </StatusBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleDelete(u)}
                      aria-label={`Hapus pengguna ${u.name}`}
                      className="text-[#525B56] hover:text-[#991B1B] hover:bg-[#FEF1F1] px-2"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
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
