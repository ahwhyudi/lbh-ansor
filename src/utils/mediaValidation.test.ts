import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  MAX_IMAGE_BYTES,
  deleteLocalUploadFile,
  detectImageMimeFromMagicBytes,
  parseMultipartBuffer,
  resolveLocalUploadPath,
  saveValidatedImageToDisk,
  validateUploadedImage,
} from '../../server/upload.ts';
import {
  formatFileSize,
  isSafeImageUrl,
  resolveMediaUrl,
  validateClientImageFile,
} from './mediaValidation.ts';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46,
  0x49, 0x46, 0x00, 0x01,
]);
const VALID_WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  Buffer.from('VP8 '),
]);

test('detects valid JPEG, PNG, and WebP magic bytes and rejects fake files', () => {
  assert.equal(detectImageMimeFromMagicBytes(VALID_JPEG), 'image/jpeg');
  assert.equal(detectImageMimeFromMagicBytes(VALID_PNG), 'image/png');
  assert.equal(detectImageMimeFromMagicBytes(VALID_WEBP), 'image/webp');
  assert.equal(detectImageMimeFromMagicBytes(Buffer.from('<svg></svg>')), null);
  assert.equal(detectImageMimeFromMagicBytes(Buffer.from('plain text file')), null);
});

test('validates uploaded image MIME, magic bytes, and 5 MB limit', () => {
  const ok = validateUploadedImage({
    originalName: 'foto.png',
    mimeType: 'image/png',
    buffer: VALID_PNG,
  });
  assert.equal(ok.ok, true);

  const spoofed = validateUploadedImage({
    originalName: 'evil.png',
    mimeType: 'image/png',
    buffer: Buffer.from('<script>alert(1)</script>'),
  });
  assert.equal(spoofed.ok, false);

  const mismatch = validateUploadedImage({
    originalName: 'foto.png',
    mimeType: 'image/jpeg',
    buffer: VALID_PNG,
  });
  assert.equal(mismatch.ok, false);

  const oversize = validateUploadedImage({
    originalName: 'big.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.concat([VALID_JPEG, Buffer.alloc(MAX_IMAGE_BYTES)]),
  });
  assert.equal(oversize.ok, false);
});

test('parses multipart buffer and extracts fields and files', () => {
  const boundary = '----TestBoundary123';
  const payload = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="folder"\r\n\r\narticles\r\n` +
        `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="cover.png"\r\nContent-Type: image/png\r\n\r\n`
    ),
    VALID_PNG,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);

  const parsed = parseMultipartBuffer(payload, `multipart/form-data; boundary=${boundary}`);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.fields.folder, 'articles');
    assert.equal(parsed.data.files.length, 1);
    assert.equal(parsed.data.files[0].originalName, 'cover.png');
    assert.equal(parsed.data.files[0].buffer.equals(VALID_PNG), true);
  }
});

test('stores and deletes images strictly inside uploads base directory', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lbh-upload-test-'));
  try {
    const saved = saveValidatedImageToDisk(
      { fieldName: 'image', originalName: '../../hack.png', mimeType: 'image/png', buffer: VALID_PNG },
      'articles',
      tmpDir
    );
    assert.equal(saved.ok, true);
    if (!saved.ok) return;

    assert.match(saved.info.url, /^\/uploads\/articles\/[0-9]+-[a-f0-9-]+\.png$/);
    assert.equal(resolveLocalUploadPath('/uploads/articles/../../etc/passwd', tmpDir), null);
    assert.equal(resolveLocalUploadPath('/uploads/unknown/file.png', tmpDir), null);

    const deleted = deleteLocalUploadFile(saved.info.url, tmpDir);
    assert.equal(deleted, true);
    assert.equal(deleteLocalUploadFile(saved.info.url, tmpDir), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('client-side image validation and URL safety checks', () => {
  assert.equal(validateClientImageFile({ name: 'a.jpg', type: 'image/jpeg', size: 1024 }).ok, true);
  assert.equal(validateClientImageFile({ name: 'a.svg', type: 'image/svg+xml', size: 1024 }).ok, false);
  assert.equal(validateClientImageFile({ name: 'a.png', type: 'image/png', size: MAX_IMAGE_BYTES + 1 }).ok, false);
  assert.equal(formatFileSize(1536), '1.5 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
  assert.equal(isSafeImageUrl('/uploads/media/test.jpg'), true);
  assert.equal(isSafeImageUrl('https://example.com/a.png'), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg/>'), false);

  // Generic octet-stream MIME from browsers is checked against extension/magic bytes
  assert.equal(
    validateClientImageFile({ name: 'banner.webp', type: 'application/octet-stream', size: 2048 }).ok,
    true
  );
  assert.equal(
    validateClientImageFile({ name: 'doc.pdf', type: 'application/octet-stream', size: 2048 }).ok,
    false
  );
  assert.equal(
    validateUploadedImage({
      originalName: 'banner.webp',
      mimeType: 'application/octet-stream',
      buffer: VALID_WEBP,
    }).ok,
    true
  );
  assert.equal(
    validateUploadedImage({
      originalName: 'fake.webp',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('not a real webp'),
    }).ok,
    false
  );

  // Split-origin asset URL resolution
  assert.equal(
    resolveMediaUrl('/storage/uploads/activities/abc.jpg', 'http://127.0.0.1:8000/'),
    'http://127.0.0.1:8000/storage/uploads/activities/abc.jpg'
  );
  assert.equal(
    resolveMediaUrl('/uploads/media/abc.png', 'http://127.0.0.1:8000'),
    'http://127.0.0.1:8000/uploads/media/abc.png'
  );
  assert.equal(
    resolveMediaUrl('/storage/uploads/activities/abc.jpg', ''),
    '/storage/uploads/activities/abc.jpg'
  );
  assert.equal(
    resolveMediaUrl('/src/assets/images/seed.jpg', 'http://127.0.0.1:8000'),
    '/src/assets/images/seed.jpg'
  );
  assert.equal(resolveMediaUrl('blob:http://localhost:3000/123', 'http://127.0.0.1:8000'), 'blob:http://localhost:3000/123');
  assert.equal(resolveMediaUrl('javascript:alert(1)', 'http://127.0.0.1:8000'), '');
});
