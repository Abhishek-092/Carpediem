import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "out");
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";

if (!fs.existsSync(outDir)) {
  console.error("Missing out/ directory. Run `npm run build` first.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".apk": "application/vnd.android.package-archive",
};

const server = http.createServer((req, res) => {
  const reqUrl = (req.url || "/").split("?")[0];
  let safePath;
  try {
    safePath = path.normalize(decodeURIComponent(reqUrl)).replace(/^(\.\.(\/|\\|$))+/, "");
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  let filePath = path.join(outDir, safePath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
    const nested = path.join(filePath, "index.html");
    filePath = fs.existsSync(nested) ? nested : path.join(outDir, "index.html");
  }

  if (!filePath.startsWith(outDir) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const headers = { "Content-Type": MIME[ext] || "application/octet-stream" };
  if (ext === ".apk") {
    headers["Content-Disposition"] = 'attachment; filename="CarpeDiem.apk"';
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other server or run with PORT=3001 npm run start`);
  } else {
    console.error("Static server error:", err.message);
  }
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`CarpeDiem static server ready at http://${host}:${port}`);
});
