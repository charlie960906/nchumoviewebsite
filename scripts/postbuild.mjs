/**
 * next build 之後自動執行（package.json 的 postbuild），處理 out/：
 *
 * 1. 字型網址加版本：把 CSS 裡的 /fonts/xxx.woff2 改成 /fonts/xxx.woff2?v=內容雜湊。
 *    字型檔名固定，加上版本後才能在 public/_headers 設永久快取，換字型時網址也會跟著變。
 *
 * 2. 補上換頁預取檔：Next 16 靜態匯出把預取資料存成 __next.program/__PAGE__.txt（資料夾），
 *    瀏覽器卻請求 __next.program.__PAGE__.txt（用點連接），導致預取全部 404。
 *    這裡把每個資料夾形式的檔案複製一份點連接的檔名。
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
if (!existsSync(OUT)) {
  console.error("postbuild: 找不到 out/，略過");
  process.exit(0);
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

// ── 1. 字型網址加版本 ──
const hashes = new Map();
const fontHash = (file) => {
  if (!hashes.has(file)) {
    const p = join(OUT, "fonts", file);
    hashes.set(file, existsSync(p) ? createHash("md5").update(readFileSync(p)).digest("hex").slice(0, 10) : null);
  }
  return hashes.get(file);
};
let cssFiles = 0;
for (const p of walk(join(OUT, "_next", "static"))) {
  if (!p.endsWith(".css")) continue;
  const css = readFileSync(p, "utf8");
  const next = css.replace(/\/fonts\/([\w.-]+\.woff2)(\?v=[\w]+)?/g, (m, file) => {
    const h = fontHash(file);
    return h ? `/fonts/${file}?v=${h}` : m;
  });
  if (next !== css) {
    writeFileSync(p, next);
    cssFiles++;
  }
}
console.log(`postbuild: ${cssFiles} 個 CSS 的字型網址已加上版本（${hashes.size} 個字型檔）`);

// ── 2. 補上換頁預取檔 ──
let copied = 0;
for (const p of walk(OUT)) {
  if (!p.endsWith(".txt")) continue;
  const parts = relative(OUT, p).split(sep);
  const i = parts.findIndex((s) => s.startsWith("__next."));
  // 只處理「__next.xxx 是資料夾」的情況（i 不是最後一段）
  if (i === -1 || i === parts.length - 1) continue;
  const flat = join(OUT, ...parts.slice(0, i), parts.slice(i).join("."));
  if (!existsSync(flat)) {
    copyFileSync(p, flat);
    copied++;
  }
}
console.log(`postbuild: 補上 ${copied} 個換頁預取檔`);
