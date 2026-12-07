import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const start = performance.now();

const html = readFileSync("src/index.html", "utf8");
const css = readFileSync("src/styles.css", "utf8");

const minifiedCss = css
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{}:;,>+~])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim();

const inlined = html
  .replace(
    /<link\s+rel="stylesheet"\s+href="styles\.css"\s*\/?>/,
    `<style>${minifiedCss}</style>`
  )
  .replace(/>\s+</g, "><")
  .replace(/\n\s*/g, " ")
  .trim();

mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", inlined, "utf8");

const rawBytes = Buffer.byteLength(inlined, "utf8");
const gzipBytes = gzipSync(inlined, { level: 9 }).length;
const elapsed = (performance.now() - start).toFixed(1);

console.log(
  `Built dist/index.html in ${elapsed}ms (${rawBytes} bytes raw, ${gzipBytes} bytes gzipped)`
);
