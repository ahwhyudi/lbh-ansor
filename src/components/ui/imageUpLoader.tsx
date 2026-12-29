import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Image as ImageIcon, Loader2, Plus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { useCms, type UploadedImageMeta } from '../../context/CmsContext';
import { useInteraction } from '../../context/InteractionContext';
import {
  extractFileNameFromUrl,
  formatFileSize,
  resolveMediaUrl,
  validateClientImageFile,
} from '../../utils/mediaValidation';
import { Button, cx } from './index';

export type ImageUploadFolder = 'media' | 'articles' | 'activities' | 'team';

/* ---------------- IMAGE PREVIEW ---------------- */

interface ImagePreviewProps {
  src?: string;
  alt: string;
  fileName?: string;
  fileSize?: number;
  aspectClass?: string;
  fit?: 'cover' | 'contain';
  placeholderLabel?: string;
  onReplace?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  progress?: number | null;
}

export function ImagePreview({
  src,
  alt,
  fileName,
  fileSize,
  aspectClass = 'aspect-[16/10]',
  fit = 'cover',
  placeholderLabel = 'Belum ada gambar dipilih',
  onReplace,
  onRemove,
  disabled = false,
  progress = null,
}: ImagePreviewProps) {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveMediaUrl(src);

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  const resolvedFileName = fileName || (src ? extractFileNameFromUrl(src) : '');

  return (
    <div className="rounded-xl border border-[#E3E8E3] bg-[#F7F9F6] overflow-hidden">
      <div className={cx('relative w-full bg-[#EEF2EC]', aspectClass)}>
        {resolvedSrc && !imgError ? (
          <img
            src={resolvedSrc}
            alt={alt}
            onError={() => setImgError(true)}
            className={cx(
              'w-full h-full',
              fit === 'contain' ? 'object-contain bg-white' : 'object-cover'
            )}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-[#66706A]">
            <ImageIcon className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
            <p className="text-[13px] font-medium">
              {imgError ? 'Gambar tidak dapat dimuat' : placeholderLabel}
            </p>
          </div>
        )}

        {progress !== null && (
          <div className="absolute inset-0 bg-[#1F2421]/60 flex flex-col items-center justify-center gap-2 p-4 text-white">
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            <p className="text-[13px] font-medium">Mengunggah gambar... {progress}%</p>
            <div className="w-full max-w-[200px] h-1.5 rounded-full bg-white/30 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {src && (
        <div className="px-3.5 py-2.5 bg-white border-t border-[#E3E8E3] flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium text-[#1F2421] truncate max-w-[220px]">
              {resolvedFileName || 'Gambar terpilih'}
            </p>
            {typeof fileSize === 'number' && fileSize > 0 && (
              <p className="text-[12px] text-[#66706A]">{formatFileSize(fileSize)}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onReplace && (
              <Button
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={onReplace}
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ganti</span>
              </Button>
            )}
            {onRemove && (
              <Button
                variant="danger"
                size="sm"
                disabled={disabled}
                onClick={onRemove}
                aria-label="Hapus gambar"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Hapus</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- SINGLE IMAGE UPLOADER ---------------- */

interface ImageUploaderProps {
  id?: string;
  label: string;
  value: string;
  folder: ImageUploadFolder;
  required?: boolean;
  helper?: string;
  error?: string;
  aspectClass?: string;
  fit?: 'cover' | 'contain';
  onChange: (url: string, meta?: UploadedImageMeta) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}

export function ImageUploader({
  id,
  label,
  value,
  folder,
  required,
  helper = 'Format: JPG, JPEG, PNG, atau WebP. Maksimal 5 MB.',
  error,
  aspectClass = 'aspect-[16/10]',
  fit = 'cover',
  onChange,
  onUploadingChange,
  disabled = false,
}: ImageUploaderProps) {
  const autoId = useId();
  const inputId = id || `upload-${autoId}`;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { uploadImage } = useCms();
  const { toast } = useInteraction();

  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localMeta, setLocalMeta] = useState<{ name: string; size?: number } | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const activeError = localError || error;
  const uploading = progress !== null;

  const processFile = async (file: File) => {
    setLocalError(null);
    const check = validateClientImageFile(file);
    if (!check.ok) {
      setLocalError(check.message);
      toast.error(check.message, 'Validasi Gambar');
      return;
    }

    const tempPreview = URL.createObjectURL(file);
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(tempPreview);
    setLocalMeta({ name: file.name, size: file.size });
    setProgress(5);
    onUploadingChange?.(true);

    try {
      const result = await uploadImage(file, folder, (pct) => setProgress(pct));
      if (!result.ok || !result.data) {
        const msg = result.error || 'Gagal mengunggah gambar ke server.';
        setLocalError(msg);
        setLocalPreview(null);
        setLocalMeta(null);
        toast.error(msg, 'Unggah Gagal');
        return;
      }

      setLocalMeta({ name: result.data.originalName, size: result.data.size });
      onChange(result.data.url, result.data);
      setLocalPreview(null);
      toast.success('Gambar berhasil diunggah.');
    } finally {
      setProgress(null);
      onUploadingChange?.(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const openPicker = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setLocalError(null);
    setLocalMeta(null);
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
    onChange('');
  };

  const previewSrc = localPreview || value;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-[13px] font-medium text-[#1F2421]">
          {label}
          {required && (
            <span className="text-[#991B1B] ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {uploading && (
          <span className="text-[12px] font-medium text-[#154A14] tabular-nums">
            Mengunggah {progress}%
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        disabled={disabled || uploading}
        className="sr-only"
      />

      {previewSrc ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !uploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cx(
            'rounded-xl transition-all',
            isDragging && 'ring-2 ring-[#154A14] ring-offset-2'
          )}
        >
          <ImagePreview
            src={previewSrc}
            alt={`Preview ${label}`}
            fileName={localMeta?.name}
            fileSize={localMeta?.size}
            aspectClass={aspectClass}
            fit={fit}
            onReplace={openPicker}
            onRemove={handleRemove}
            disabled={disabled || uploading}
            progress={progress}
          />
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled || uploading ? -1 : 0}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !uploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          aria-invalid={Boolean(activeError)}
          className={cx(
            'flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154A14]',
            activeError
              ? 'border-[#DC2626] bg-[#FEF1F1]/40'
              : isDragging
                ? 'border-[#154A14] bg-[#EAF1E8]'
                : 'border-[#CBD3CB] bg-[#F7F9F6] hover:border-[#154A14]/60 hover:bg-[#EAF1E8]/50',
            (disabled || uploading) && 'opacity-60 pointer-events-none'
          )}
        >
          <span className="w-10 h-10 rounded-xl bg-white border border-[#E3E8E3] text-[#154A14] flex items-center justify-center">
            <UploadCloud className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <p className="text-[13.5px] font-semibold text-[#1F2421]">
              Klik untuk pilih gambar atau seret file ke sini
            </p>
            <p className="text-[12px] text-[#66706A]">{helper}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E3E8E3] text-[12.5px] font-medium text-[#154A14]">
            Pilih Gambar dari Perangkat
          </span>
        </div>
      )}

      {activeError ? (
        <p className="text-[12.5px] text-[#991B1B]" role="alert">
          {activeError}
        </p>
      ) : previewSrc ? (
        <p className="text-[12px] text-[#66706A]">{helper}</p>
      ) : null}
    </div>
  );
}

/* ---------------- GALLERY MULTI-IMAGE UPLOADER ---------------- */

interface GalleryImageUploaderProps {
  id?: string;
  label: string;
  urls: string[];
  folder: ImageUploadFolder;
  maxImages?: number;
  onChange: (urls: string[]) => void;
  disabled?: boolean;
}

export function GalleryImageUploader({
  id,
  label,
  urls,
  folder,
  maxImages = 8,
  onChange,
  disabled = false,
}: GalleryImageUploaderProps) {
  const autoId = useId();
  const inputId = id || `gallery-${autoId}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { uploadImage } = useCms();
  const { toast } = useInteraction();
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remaining = Math.max(0, maxImages - urls.length);
    if (remaining === 0) {
      toast.warning(`Maksimal ${maxImages} gambar galeri.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    const addedUrls: string[] = [];
    setUploadingCount(files.length);

    try {
      for (const file of files) {
        const check = validateClientImageFile(file);
        if (!check.ok) {
          toast.error(`${file.name}: ${check.message}`, 'File Ditolak');
          continue;
        }
        const res = await uploadImage(file, folder);
        if (res.ok && res.data) {
          addedUrls.push(res.data.url);
        } else {
          toast.error(res.error || `Gagal mengunggah ${file.name}.`);
        }
      }

      if (addedUrls.length > 0) {
        onChange([...urls, ...addedUrls]);
        toast.success(`${addedUrls.length} gambar galeri berhasil diunggah.`);
      }
    } finally {
      setUploadingCount(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-[13px] font-medium text-[#1F2421]">
          {label} <span className="text-[#66706A] font-normal">({urls.length}/{maxImages})</span>
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={(e) => void handleFiles(e.target.files)}
          disabled={disabled || uploadingCount > 0 || urls.length >= maxImages}
          className="sr-only"
        />
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || uploadingCount > 0 || urls.length >= maxImages}
          onClick={() => inputRef.current?.click()}
        >
          {uploadingCount > 0 ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {uploadingCount > 0 ? `Mengunggah ${uploadingCount} file...` : 'Tambah Foto Galeri'}
          </span>
        </Button>
      </div>

      {urls.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {urls.map((url, idx) => (
            <GalleryThumbnail
              key={`${url}-${idx}`}
              url={url}
              index={idx}
              onRemove={() => onChange(urls.filter((_, i) => i !== idx))}
            />
          ))}
        </div>
      ) : (
        <p className="text-[12.5px] text-[#66706A] bg-[#F7F9F6] border border-[#E3E8E3] rounded-lg px-3.5 py-2.5">
          Opsional: tambahkan beberapa foto dokumentasi tambahan (JPG, PNG, WebP maks. 5 MB/file).
        </p>
      )}
    </div>
  );
}

function GalleryThumbnail({
  url,
  index,
  onRemove,
}: {
  url: string;
  index: number;
  onRemove: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const resolvedUrl = resolveMediaUrl(url);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  return (
    <div className="relative group rounded-lg overflow-hidden border border-[#E3E8E3] bg-[#F7F9F6] aspect-[4/3]">
      {resolvedUrl && !imgError ? (
        <img
          src={resolvedUrl}
          alt={`Foto galeri ${index + 1}`}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[#66706A]">
          <ImageIcon className="w-5 h-5 mb-1 opacity-70" aria-hidden="true" />
          <span className="text-[11px] font-medium">Gagal memuat</span>
        </div>
      )}
      <button
        type="button"
        aria-label={`Hapus foto galeri ${index + 1}`}
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-[#1F2421]/75 text-white hover:bg-[#991B1B] inline-flex items-center justify-center transition-colors cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
