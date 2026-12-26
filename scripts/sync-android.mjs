import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const destDir = path.join(root, "android", "app", "src", "main", "assets", "www");

if (!fs.existsSync(outDir)) {
  console.error("Missing out/ directory. Run `npm run build` first.");
  process.exit(1);
}

// Exclude packaged APKs so CarpeDiem.apk is never bundled inside itself
function copyRecursive(src, dst, relPath = "") {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const entryRel = relPath ? `${relPath}/${entry.name}` : entry.name;
    if (entry.name.endsWith(".apk")) continue;

    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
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
function measure(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) measure(p);
    else {
      fileCount++;
      totalBytes += fs.statSync(p).size;
    }
  }
}
measure(destDir);
console.log(`Synced ${fileCount} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB) to android/app/src/main/assets/www`);
console.log("shop/index.html present:", fs.existsSync(path.join(destDir, "shop", "index.html")));
