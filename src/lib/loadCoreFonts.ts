/**
 * 預載自架字型的常用字檔（core），給 Canvas 繪字前用。
 *
 * 不用 document.fonts.load(字型, 文字)：罕用字塊（ext）的 unicode-range 是整段範圍、會涵蓋常用字，
 * 那個 API 會把範圍涵蓋那些字的字型檔全部下載，等於白抓一堆罕用字塊。
 * fonts.css（scripts/subset-fonts.py 產生）在罕用字塊上加了 font-feature-settings: "kern" 當標記，
 * 這裡只載入沒有標記的 core。網站文案的字都在 core 裡；不在 core 的罕用字會由後備字型畫出。
 *
 * @param fontStack CSS font-family 字串（可含多個字族，例如 getComputedStyle(el).fontFamily）
 * @param weights   要載入的字重；省略則載入這些字族的所有字重
 */
export async function loadCoreFonts(fontStack: string, weights?: number[]): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  const families = new Set(fontStack.split(",").map((f) => f.trim().replace(/^["']|["']$/g, "")));
  const jobs: Promise<unknown>[] = [];
  document.fonts.forEach((face) => {
    if (face.featureSettings !== "normal") return;
    if (!families.has(face.family.replace(/^["']|["']$/g, ""))) return;
    if (weights && !weights.some((w) => inWeight(face.weight, w))) return;
    jobs.push(face.load().catch(() => undefined));
  });
  await Promise.all(jobs);
}

/** FontFace.weight 可能是 "400"、"bold" 或範圍 "100 400" */
function inWeight(range: string, w: number) {
  const [a, b = a] = range
    .split(/\s+/)
    .map((x) => (x === "normal" ? 400 : x === "bold" ? 700 : Number(x)));
  return w >= a && w <= b;
}
