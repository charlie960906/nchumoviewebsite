import { code128B } from "./code128";
import { site } from "./site";
import { THEME } from "./theme";
import { loadCoreFonts } from "./loadCoreFonts";

/**
 * 撕下的電影票根：在瀏覽器端用 Canvas 畫成 1080×1350（4:5，IG 貼文尺寸）的 PNG。
 * portrait（電腦版）：直式票根，右側是撕開的鋸齒邊，右上右下保留半圓缺口。
 * landscape（手機版）：橫式票根，上緣是撕開的鋸齒邊，左上右上保留半圓缺口，跟手機上看到的票根一樣。
 */
export type StubSpec = {
  title: string;
  titleEn?: string;
  meta: string[];
  code: string;
  /** 例如「2027.03.19 FRI 18:30」 */
  when: string;
  /** 票根上實際使用的字型（從頁面元素的 computed style 取得，畫出來才會一致） */
  fontFamily: string;
  /** 預設 portrait；手機版傳 landscape */
  layout?: "portrait" | "landscape";
  /** 畫面上票根的寬÷高；有給就照這個比例畫，撕下來的票根才不會變長或變扁 */
  ratio?: number;
};

const PAPER = "#f2f2f0";
const INK = "#3a3a3a";
const BAR = "#4e5d80";

export async function renderStub(s: StubSpec): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const f = s.fontFamily;
  const text = [s.title, s.titleEn ?? "", ...s.meta, THEME, site.name].join("");
  // 只拿英數去 fonts.load：中文字會落進罕用字塊的整段範圍、誤下載（空字串時給 "A"）
  const ascii = text.replace(/[^\x20-\x7E]/g, "") || "A";
  try {
    // 自架中文字型只預載常用字檔（見 loadCoreFonts）；Inter 等其他字型照舊依文字載入
    await Promise.all([
      loadCoreFonts(f, [300, 500, 700]),
      document.fonts.load(`300 64px ${f}`, ascii),
      document.fonts.load(`italic 500 38px ${f}`, ascii),
      document.fonts.load(`700 40px ${f}`, ascii),
    ]);
  } catch {}

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const spacing = (px: number) => {
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
  };

  const land = s.layout === "landscape";
  // 票根大小：照畫面上票根的比例，放進最大 920×940 的範圍；沒給比例時用原本的 720×860／920×640。
  // 內部的字級、間距以原本尺寸為基準，依 k 等比例縮放。下方電影節資訊約佔 200px，整組垂直置中。
  const baseW = land ? 920 : 720;
  const baseH = land ? 640 : 860;
  const ratio = s.ratio && Number.isFinite(s.ratio) && s.ratio > 0 ? s.ratio : baseW / baseH;
  const w = Math.round(Math.min(920, 940 * ratio));
  const h = Math.round(w / ratio);
  const k = Math.min(w / baseW, h / baseH);
  /** 垂直位置照票根高度等比例分配（k 管字級與水平間距），票根變高時文字跟著往下排、不會擠在上半部 */
  const ky = h / baseH;
  const x = Math.round((W - w) / 2);
  const y = Math.round((H - (h + 200)) / 2);
  const r = 28 * k;
  const n = 46 * k;

  // 夜空底＋漣漪
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1d3352");
  bg.addColorStop(0.6, "#0a2234");
  bg.addColorStop(1, "#001218");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  for (let i = 1; i <= 6; i++) {
    g.strokeStyle = `rgba(140,196,236,${0.22 - i * 0.03})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(W / 2, y + h * 0.5, i * 130, i * 130, 0, 0, Math.PI * 2);
    g.stroke();
  }

  g.beginPath();
  if (land) {
    // 上緣撕開的鋸齒邊、左上右上半圓缺口、下方兩角圓角
    g.moveTo(x, y + n);
    g.arc(x, y, n, Math.PI / 2, 0, true);
    let xx = x + n;
    let out = true;
    while (xx < x + w - n) {
      xx = Math.min(xx + 12 * k, x + w - n);
      g.lineTo(xx, y + (out ? 0 : 9 * k));
      out = !out;
    }
    g.arc(x + w, y, n, Math.PI, Math.PI / 2, true);
    g.lineTo(x + w, y + h - r);
    g.arcTo(x + w, y + h, x + w - r, y + h, r);
    g.lineTo(x + r, y + h);
    g.arcTo(x, y + h, x, y + h - r, r);
  } else {
    // 左側圓角、右側撕開的鋸齒邊、右上右下半圓缺口
    g.moveTo(x + r, y);
    g.lineTo(x + w - n, y);
    g.arc(x + w, y, n, Math.PI, Math.PI / 2, true);
    let yy = y + n;
    let out = true;
    while (yy < y + h - n) {
      yy = Math.min(yy + 12 * k, y + h - n);
      g.lineTo(x + w - (out ? 0 : 9 * k), yy);
      out = !out;
    }
    g.arc(x + w, y + h, n, (Math.PI * 3) / 2, Math.PI, true);
    g.lineTo(x + r, y + h);
    g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r);
    g.arcTo(x, y, x + r, y, r);
  }
  g.closePath();
  g.save();
  g.shadowColor = "rgba(0,0,0,0.45)";
  g.shadowBlur = 50;
  g.shadowOffsetY = 20;
  g.fillStyle = PAPER;
  g.fill();
  g.restore();

  // 直式條碼（兩種版型都在票根左側）
  const widths = code128B(s.code);
  const total = widths.reduce((a, b) => a + b, 0) + 20;
  const bx = x + (land ? 70 : 64) * k;
  const by = y + 80 * k;
  const bh = h - 160 * k;
  const bw = (land ? 84 : 92) * k;
  const unit = bh / total;
  g.fillStyle = BAR;
  let at = by + 10 * unit;
  widths.forEach((m, i) => {
    if (i % 2 === 0) g.fillRect(bx, at, bw, m * unit);
    at += m * unit;
  });

  // 片名與片目
  const tx = x + 210 * k;
  const maxW = x + w - 60 * k - tx;
  g.textBaseline = "alphabetic";
  g.textAlign = "left";
  g.fillStyle = INK;
  spacing(10 * k);
  g.font = `300 ${64 * k}px ${f}`;
  g.fillText(s.title, tx, y + 150 * ky, maxW);
  spacing(2 * k);
  if (s.titleEn) {
    g.font = `italic 500 ${38 * k}px ${f}`;
    g.fillText(s.titleEn, tx, y + 150 * ky + (land ? 65 : 70) * k, maxW);
  }
  g.font = `300 ${34 * k}px ${f}`;
  const metaTop = y + (land ? 310 : 360) * ky;
  const metaGap = (land ? 52 : 60) * Math.max(k, Math.min(ky, k * 1.4));
  s.meta.forEach((m, i) => g.fillText(m, tx, metaTop + i * metaGap, maxW));
  spacing(4 * k);
  g.fillStyle = BAR;
  g.font = `500 ${26 * k}px ${f}`;
  g.fillText(`ADMIT ONE · ${s.when}`, tx, y + h - (land ? 56 : 80) * k, maxW);

  // 下方電影節資訊
  spacing(2);
  g.textAlign = "center";
  g.fillStyle = "#EAF0F7";
  g.font = `700 40px ${f}`;
  g.fillText(`2027 中興星空電影節「${THEME}」`, W / 2, y + h + 120);
  g.fillStyle = "#8B95A7";
  g.font = `400 30px ${f}`;
  g.fillText(`${s.when}｜國立中興大學`, W / 2, y + h + 172);

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/png"));
}
