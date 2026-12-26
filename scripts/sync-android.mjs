import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const destDir = path.join(root, "android", "app", "src", "main", "assets", "www");

if (!fs.existsSync(outDir)) {
  console.error("Missing out/ directory. Run `npm run build` first.");
  process.exit(1);
}

// Android AAPT2 silently strips directories starting with "_" (like "_next/").
// Copy "_next/" as "next/" in assets/www; MainActivity.kt maps "/_next/*" -> "www/next/*".
function copyRecursive(src, dst, relPath = "") {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const destName = !relPath && entry.name === "_next" ? "next" : entry.name;
    const entryRel = relPath ? `${relPath}/${destName}` : destName;
    if (entry.name.endsWith(".apk")) continue;

    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, destName);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, dstPath, entryRel);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

fs.rmSync(destDir, { recursive: true, force: true });
copyRecursive(outDir, destDir, "");

let totalBytes = 0;
let fileCount = 0;
let cssCount = 0;
let jsCount = 0;
function measure(dir, rel = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    const r = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) measure(p, r);
    else {
      fileCount++;
      totalBytes += fs.statSync(p).size;
      if (r.startsWith("next/static/css/") && r.endsWith(".css")) cssCount++;
      if (r.startsWith("next/static/chunks/") && r.endsWith(".js")) jsCount++;
    }
  }
}
measure(destDir);

console.log(`Synced ${fileCount} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB) to android/app/src/main/assets/www`);
console.log(`Bundle check -> CSS: ${cssCount}, JS chunks: ${jsCount}, shop/index.html: ${fs.existsSync(path.join(destDir, "shop", "index.html"))}`);

if (cssCount === 0 || jsCount === 0) {
  console.error("FATAL: Missing Next.js CSS or JS chunks under assets/www/next/static/!");
  process.exit(1);
}
