import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const publicDir = path.resolve(rootDir, 'public');

if (!fs.existsSync(distDir)) {
  console.error('Folder dist/ belum tersedia. Jalankan `vite build` terlebih dahulu.');
  process.exit(1);
}

fs.mkdirSync(publicDir, { recursive: true });

// Copy compiled JS/CSS bundles
const distAssets = path.resolve(distDir, 'assets');
const publicAssets = path.resolve(publicDir, 'assets');
if (fs.existsSync(distAssets)) {
  fs.rmSync(publicAssets, { recursive: true, force: true });
  fs.cpSync(distAssets, publicAssets, { recursive: true, force: true });
}

// Copy unbundled image assets referenced via "/src/assets/..."
const distSrcAssets = path.resolve(distDir, 'src/assets');
const publicSrcAssets = path.resolve(publicDir, 'src/assets');
if (fs.existsSync(distSrcAssets)) {
  fs.rmSync(publicSrcAssets, { recursive: true, force: true });
  fs.cpSync(distSrcAssets, publicSrcAssets, { recursive: true, force: true });
}

// Save index.html as app.html so public/index.php stays the Laravel front controller
const distIndex = path.resolve(distDir, 'index.html');
const publicAppHtml = path.resolve(publicDir, 'app.html');
if (fs.existsSync(distIndex)) {
  fs.copyFileSync(distIndex, publicAppHtml);
}

console.log('Build React berhasil disalin ke folder public/ untuk Laravel 12+.');
