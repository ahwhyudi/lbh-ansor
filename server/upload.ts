import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Request } from 'express';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_UPLOAD_FOLDERS = ['media', 'articles', 'activities', 'team'] as const;
export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export interface ParsedImageFile {
  fieldName: string;
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface MultipartResult {
  fields: Record<string, string>;
  files: ParsedImageFile[];
}

export interface StoredUploadInfo {
  url: string;
  path: string;
  originalName: string;
  mimeType: string;
  size: number;
  folder: UploadFolder;
  uploadedAt: string;
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export function normalizeUploadFolder(input?: string): UploadFolder {
  const clean = (input || 'media').trim().toLowerCase();
  return (ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(clean)
    ? (clean as UploadFolder)
    : 'media';
}

export function detectImageMimeFromMagicBytes(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export function validateUploadedImage(file: {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}): { ok: true; detectedMime: 'image/jpeg' | 'image/png' | 'image/webp'; ext: string } | { ok: false; message: string } {
  if (!file.buffer || file.buffer.length === 0) {
    return { ok: false, message: 'File gambar kosong atau rusak.' };
  }

  if (file.buffer.length > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      message: 'Ukuran gambar melebihi batas maksimal 5 MB. Silakan kompres atau pilih gambar lain.',
    };
  }

  const ext = path.extname(file.originalName || '').toLowerCase();
  if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      message: 'Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WebP.',
    };
  }

  const declaredMime = (file.mimeType || '').toLowerCase().split(';')[0].trim();
  const isGenericMime = !declaredMime || declaredMime === 'application/octet-stream';
  if (!isGenericMime && !MIME_TO_EXT[declaredMime]) {
    return {
      ok: false,
      message: 'Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WebP.',
    };
  }

  const detectedMime = detectImageMimeFromMagicBytes(file.buffer);
  if (!detectedMime) {
    return {
      ok: false,
      message: 'Isi file bukan gambar JPG, PNG, atau WebP yang valid.',
    };
  }

  // Guard against extension/MIME spoofing (allow jpeg/jpg equivalence)
  const normalizedDeclared = declaredMime === 'image/jpg' ? 'image/jpeg' : declaredMime;
  if (!isGenericMime && normalizedDeclared !== detectedMime) {
    return {
      ok: false,
      message: 'Jenis file tidak sesuai dengan isi gambar sebenarnya.',
    };
  }

  return {
    ok: true,
    detectedMime,
    ext: MIME_TO_EXT[detectedMime] || 'jpg',
  };
}

export function getUploadsBaseDir(): string {
  return path.resolve(process.cwd(), '.data', 'uploads');
}

export function ensureUploadsDir(baseDir: string, folder: UploadFolder): string {
  const dir = path.resolve(baseDir, folder);
  if (!dir.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error('Invalid upload folder path');
  }
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function sanitizeDisplayFileName(originalName: string): string {
  const base = path.basename(originalName || 'gambar');
  return base.replace(/[^\w.\-\s()]/g, '_').slice(0, 120) || 'gambar';
}

export function saveValidatedImageToDisk(
  file: ParsedImageFile,
  folderInput?: string,
  baseDir: string = getUploadsBaseDir()
): { ok: true; info: StoredUploadInfo } | { ok: false; message: string; status: number } {
  const validation = validateUploadedImage(file);
  if (!validation.ok) {
    return { ok: false, message: validation.message, status: 422 };
  }

  const folder = normalizeUploadFolder(folderInput);
  const targetDir = ensureUploadsDir(baseDir, folder);
  const safeName = `${Date.now()}-${crypto.randomUUID()}.${validation.ext}`;
  const targetPath = path.resolve(targetDir, safeName);

  if (!targetPath.startsWith(`${targetDir}${path.sep}`)) {
    return { ok: false, message: 'Path penyimpanan file tidak valid.', status: 400 };
  }

  fs.writeFileSync(targetPath, file.buffer);

  const relativeUrl = `/uploads/${folder}/${safeName}`;
  return {
    ok: true,
    info: {
      url: relativeUrl,
      path: `${folder}/${safeName}`,
      originalName: sanitizeDisplayFileName(file.originalName),
      mimeType: validation.detectedMime,
      size: file.buffer.length,
      folder,
      uploadedAt: new Date().toISOString().slice(0, 10),
    },
  };
}

export function resolveLocalUploadPath(
  imageUrl: string,
  baseDir: string = getUploadsBaseDir()
): string | null {
  if (!imageUrl || typeof imageUrl !== 'string') return null;
  let pathname = imageUrl.trim();

  // Strip origin only if same local upload prefix
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname;
    } catch {
      return null;
    }
  }

  const match = pathname.match(/^\/uploads\/([a-z0-9_-]+)\/([a-zA-Z0-9._-]+)$/);
  if (!match) return null;

  const [, folder, filename] = match;
  if (!(ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(folder)) return null;

  const resolved = path.resolve(baseDir, folder, filename);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) return null;
  return resolved;
}

export function deleteLocalUploadFile(
  imageUrl: string,
  baseDir: string = getUploadsBaseDir()
): boolean {
  const resolved = resolveLocalUploadPath(imageUrl, baseDir);
  if (!resolved) return false;
  if (!fs.existsSync(resolved)) return false;
  try {
    fs.unlinkSync(resolved);
    return true;
  } catch {
    return false;
  }
}

export function parseMultipartBuffer(
  rawBody: Buffer,
  contentTypeHeader: string
): { ok: true; data: MultipartResult } | { ok: false; message: string } {
  const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) {
    return { ok: false, message: 'Header multipart tidak valid.' };
  }

  const boundary = `--${boundaryMatch[1] || boundaryMatch[2]}`;
  const boundaryBuf = Buffer.from(boundary);
  const fields: Record<string, string> = {};
  const files: ParsedImageFile[] = [];

  let offset = rawBody.indexOf(boundaryBuf);
  if (offset === -1) {
    return { ok: false, message: 'Format unggahan tidak valid.' };
  }

  while (offset !== -1) {
    const start = offset + boundaryBuf.length;
    if (rawBody.subarray(start, start + 2).toString('ascii') === '--') {
      break;
    }

    const partStart =
      rawBody[start] === 0x0d && rawBody[start + 1] === 0x0a ? start + 2 : start;
    const nextBoundary = rawBody.indexOf(boundaryBuf, partStart);
    if (nextBoundary === -1) break;

    let partEnd = nextBoundary;
    if (rawBody[partEnd - 2] === 0x0d && rawBody[partEnd - 1] === 0x0a) {
      partEnd -= 2;
    }

    const part = rawBody.subarray(partStart, partEnd);
    const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEnd !== -1) {
      const headerText = part.subarray(0, headerEnd).toString('utf8');
      const bodyBuf = part.subarray(headerEnd + 4);

      const nameMatch = headerText.match(/name="([^"]+)"/i);
      const filenameMatch = headerText.match(/filename="([^"]*)"/i);
      const ctMatch = headerText.match(/content-type:\s*([^\r\n]+)/i);

      if (nameMatch) {
        const fieldName = nameMatch[1];
        if (filenameMatch) {
          files.push({
            fieldName,
            originalName: filenameMatch[1],
            mimeType: ctMatch ? ctMatch[1].trim() : '',
            buffer: bodyBuf,
          });
        } else {
          fields[fieldName] = bodyBuf.toString('utf8').trim();
        }
      }
    }

    offset = nextBoundary;
  }

  return { ok: true, data: { fields, files } };
}

export function readMultipartRequest(
  req: Request,
  maxRequestBytes: number = MAX_IMAGE_BYTES + 256 * 1024
): Promise<{ ok: true; data: MultipartResult } | { ok: false; message: string; status: number }> {
  return new Promise((resolve) => {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      resolve({
        ok: false,
        message: 'Gunakan format multipart/form-data untuk mengunggah gambar.',
        status: 400,
      });
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    const finish = (
      result: { ok: true; data: MultipartResult } | { ok: false; message: string; status: number }
    ) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > maxRequestBytes) {
        finish({
          ok: false,
          message: 'Ukuran gambar melebihi batas maksimal 5 MB. Silakan pilih file yang lebih kecil.',
          status: 413,
        });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', () => {
      finish({ ok: false, message: 'Koneksi unggahan terputus. Silakan coba lagi.', status: 400 });
    });

    req.on('end', () => {
      if (settled) return;
      const parsed = parseMultipartBuffer(Buffer.concat(chunks), contentType);
      if (!parsed.ok) {
        finish({ ok: false, message: parsed.message, status: 400 });
        return;
      }
      finish({ ok: true, data: parsed.data });
    });
  });
}
