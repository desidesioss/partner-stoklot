import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 4174);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function contentType(file) {
  return types[path.extname(file).toLowerCase()] || "application/octet-stream";
}

function safeFile(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const rel = decoded.replace(/^[/\\]+/, "");
  if (rel.split(/[/\\]/).includes("..")) return null;
  const file = path.resolve(root, rel);
  if (file !== path.resolve(root) && !file.startsWith(path.resolve(root) + path.sep)) return null;
  return file;
}

function streamFile(file, req, res) {
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentType(file), "Cache-Control": "no-cache" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(file).pipe(res);
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  let file = safeFile(url.pathname);
  if (!file) {
    res.writeHead(400);
    res.end("Bad path");
    return;
  }
  fs.stat(file, (error, stat) => {
    if (!error && stat.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        res.writeHead(301, { Location: `${url.pathname}/` });
        res.end();
        return;
      }
      file = path.join(file, "index.html");
    }
    streamFile(file, req, res);
  });
}).listen(port, "0.0.0.0", () => {
  console.log(`partner-stoklot (local): http://127.0.0.1:${port}/`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if ((net.family === "IPv4" || net.family === 4) && !net.internal) {
        console.log(`LAN: http://${net.address}:${port}/`);
      }
    }
  }
});