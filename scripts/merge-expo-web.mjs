import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const viteDistDir = path.resolve(rootDir, 'dist');
const expoDistDir = path.resolve(rootDir, 'info-vaulte-package-main', 'dist');

if (!fs.existsSync(viteDistDir)) {
  throw new Error(`Vite dist directory not found: ${viteDistDir}`);
}
if (!fs.existsSync(expoDistDir)) {
  throw new Error(`Expo Web dist directory not found: ${expoDistDir}`);
}

function copyNonOverwriting(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyNonOverwriting(srcPath, dstPath);
    } else if (!fs.existsSync(dstPath)) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

// 1. Place Expo Web index.html under dist/app/index.html
const appDir = path.join(viteDistDir, 'app');
fs.mkdirSync(appDir, { recursive: true });
fs.copyFileSync(path.join(expoDistDir, 'index.html'), path.join(appDir, 'index.html'));

// 2. Copy Expo static directories (_expo, icons)
for (const dirName of ['_expo', 'icons']) {
  const src = path.join(expoDistDir, dirName);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(viteDistDir, dirName), { recursive: true, force: true });
  }
}

// 3. Merge Expo assets into dist/assets without overwriting Vite's assets
copyNonOverwriting(path.join(expoDistDir, 'assets'), path.join(viteDistDir, 'assets'));

// 4. Copy PWA root files (manifest.json, sw.js, favicon.ico) without overwriting Vite index.html
for (const fileName of ['manifest.json', 'sw.js', 'favicon.ico']) {
  const srcFile = path.join(expoDistDir, fileName);
  const dstFile = path.join(viteDistDir, fileName);
  if (fs.existsSync(srcFile) && !fs.existsSync(dstFile)) {
    fs.copyFileSync(srcFile, dstFile);
  }
}

console.log('Merged Expo Web static export into dist/app/ cleanly without overwriting Vite assets.');
