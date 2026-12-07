import http from "node:http";
import { readFileSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const raw = readFileSync("dist/index.html");
const gzip = gzipSync(raw, { level: 9 });
const br = brotliCompressSync(raw);

const server = http.createServer((req, res) => {
  if (req.url === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url !== "/" && req.url !== "/index.html") {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const accept = req.headers["accept-encoding"] || "";
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
    Vary: "Accept-Encoding",
  };

  if (accept.includes("br")) {
    res.writeHead(200, { ...headers, "Content-Encoding": "br", "Content-Length": br.length });
    res.end(br);
  } else if (accept.includes("gzip")) {
    res.writeHead(200, { ...headers, "Content-Encoding": "gzip", "Content-Length": gzip.length });
    res.end(gzip);
  } else {
    res.writeHead(200, { ...headers, "Content-Length": raw.length });
    res.end(raw);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio running at http://${HOST}:${PORT}`);
});
