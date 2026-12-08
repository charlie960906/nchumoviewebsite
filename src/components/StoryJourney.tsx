"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { m, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { getZone, zonePath } from "@/lib/zones";
import { previewHref } from "@/lib/construction";

/**
 * 策展理念頁「一滴水的旅程」完整版（直向）：
 * 往下捲，一條發光的水線跟著畫出來，沿路經過七個畫面——
 * 一滴水落下 → 佗？（落到土地上）→ 佇。（凝住，固）→ 液・星場（匯流）
 * → 傍？（分岔口）→ 佮～（出海口）→ 氣（凝成下一滴雨）。
 * 首頁的 StatesScroll 是「固 → 液 → 氣」冰塊原地變形的簡化版；這裡以「佗？佇。傍？佮～」為主線，畫面語彙刻意不同。
 *
 * 版面：桌機文字在左、水線與插圖在右（每格的插圖上下用直線接起來，整條線連續）；
 * 手機左側一條直線當軌道，插圖在上、文字在下。
 */

const gia = getZone("gia")!;
const siu = getZone("siu")!;

/* ───────── 內容（文字可直接在這裡改） ───────── */
type Stage = {
  id: string;
  tag: string;
  char?: string;
  mark?: string;
  roman?: string;
  gloss?: string;
  lead: string;
  text: string;
  link?: { href: string; label: string };
  /** 進入新水態時的段落導言（例如 固・涯「留在原地」） */
  intro?: { title: string; body: string };
  Scene: (props: { v: MotionValue<number> }) => React.ReactNode;
  /** 這格往下接的線改成霧氣的虛線（水蒸散成氣） */
  mistOut?: boolean;
};

/* ───────── 小工具 ───────── */
/** 一段捲動區間 [a, b] 映射成 0–1 */
const useSeg = (v: MotionValue<number>, a: number, b: number) => useTransform(v, [a, b], [0, 1]);

/** 依捲動畫出來的水線（pathLength 為 0 時圓頭線端仍會留一個點，所以一起把透明度歸零） */
function Line({ v, d, w = 3, color = "#bae6fd", fade = 1 }: { v: MotionValue<number>; d: string; w?: number; color?: string; fade?: number }) {
  const on = useTransform(v, (x) => (x > 0.001 ? fade : 0));
  return <m.path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: v, opacity: on }} />;
}

/** 波浪線（出海口的「～」） */
const wave = (y: number, x0: number, x1: number, amp = 7, len = 34) => {
  let d = `M${x0} ${y} q${len / 2} ${-amp} ${len} 0`;
  for (let x = x0 + len; x + len <= x1; x += len) d += ` t${len} 0`;
  return d;
};

/** 土地：地表線、底下的土層與幾道地層線 */
function Soil({ top }: { top: number }) {
  return (
    <g>
      <path d={`M10 ${top} C120 ${top - 6} 280 ${top - 6} 390 ${top} L390 480 L10 480 Z`} fill="url(#sj-soil)" />
      {top > 0 && (
        <>
          <path d={`M10 ${top} C120 ${top - 6} 280 ${top - 6} 390 ${top}`} fill="none" stroke="#7dd3fc" strokeOpacity=".35" strokeWidth="1.5" />
          {[60, 104, 150, 252, 300, 344].map((x, i) => (
            <path key={x} d={`M${x} ${top - 4} l${i % 2 ? 3 : -3} -10`} stroke="#5b86ad" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" />
          ))}
        </>
      )}
      <g fill="none" stroke="#5b86ad" strokeOpacity=".18" strokeWidth="1" strokeDasharray="10 8">
        {[top + 90, top + 170, top + 250].filter((y) => y < 470).map((y) => (
          <path key={y} d={`M30 ${y} C140 ${y + 6} 260 ${y - 6} 370 ${y}`} />
        ))}
      </g>
    </g>
  );
}

/** 一組往外推開的漣漪 */
function Ripples({ cx, cy, rx, ry, n = 3, color = "#e0f2fe", dur = 3.6 }: { cx: number; cy: number; rx: number; ry: number; n?: number; color?: string; dur?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={color}
          strokeOpacity=".7"
          strokeWidth="1.3"
          className="states-ripple"
          style={{ animationDuration: `${dur}s`, animationDelay: `${(i * dur) / n}s` }}
        />
      ))}
    </>
  );
}

const DROP = "M0 -20 C0 -20 11 -5 11 1 A11 11 0 0 1 -11 1 C-11 -5 0 -20 0 -20 Z";

/* ───────── 七個畫面（viewBox 400×480；水線從頂端中央 200,0 進來、從底部中央 200,480 出去） ───────── */

/** 0. 一滴水從天而降，落下泛起漣漪 */
function SceneFall({ v }: { v: MotionValue<number> }) {
  const trail = useSeg(v, 0, 0.55);
  const seep = useSeg(v, 0.6, 1);
  const dropY = useTransform(v, [0, 0.55], [40, 300]);
  const dropO = useTransform(v, [0, 0.03, 0.52, 0.56], [0, 1, 1, 0]);
  const ripple = useSeg(v, 0.53, 0.62);
  return (
    <>
      <ellipse cx="200" cy="300" rx="200" ry="40" fill="url(#sj-pool)" />
      <m.g style={{ opacity: ripple }}>
        <Ripples cx={200} cy={300} rx={180} ry={28} />
      </m.g>
      <Line v={trail} d="M200 40 L200 300" w={2} fade={0.5} />
      <Line v={seep} d="M200 300 L200 480" />
      <m.g style={{ x: 200, y: dropY, opacity: dropO }}>
        <path d={DROP} fill="#e0f2fe" />
      </m.g>
    </>
  );
}

/** 1. 佗？：水滴停在土地上，旁邊浮出問號 */
function SceneWhere({ v }: { v: MotionValue<number> }) {
  const a = useSeg(v, 0, 0.35);
  const bead = useSeg(v, 0.3, 0.4);
  const q = useSeg(v, 0.35, 0.5);
  const qY = useTransform(v, [0.35, 0.5], [14, 0]);
  const b = useSeg(v, 0.5, 1);
  return (
    <>
      <Soil top={172} />
      <Line v={a} d="M200 0 L200 166" />
      <m.circle cx="200" cy="168" r="9" fill="#e0f2fe" style={{ opacity: bead, scale: bead }} />
      <m.text x="250" y="160" fontSize="120" fontWeight="900" fill="#eaf0f7" style={{ opacity: q, y: qY, fontFamily: "var(--font-serif)" }}>
        ？
      </m.text>
      <Line v={b} d="M200 178 C200 240 170 270 180 330 C190 390 222 420 200 480" />
    </>
  );
}

/** 2. 佇。：水滲進土裡、凝成一塊冰，問號落成句點 */
function SceneStay({ v }: { v: MotionValue<number> }) {
  const a = useSeg(v, 0, 0.4);
  const ice = useSeg(v, 0.38, 0.6);
  const iceFill = useTransform(v, [0.5, 0.66], [0, 0.9]);
  const facet = useTransform(v, [0.55, 0.68], [0, 0.5]);
  // 上一格的問號還淡淡留著，冰凝住時才消失、換成句點
  const q = useTransform(v, [0, 0.15, 0.4, 0.6], [0, 0.45, 0.45, 0]);
  const dot = useSeg(v, 0.58, 0.74);
  const b = useSeg(v, 0.7, 1);
  return (
    <>
      <Soil top={0} />
      <Line v={a} d="M200 0 C200 50 232 80 222 130 C212 180 200 190 200 228" />
      <m.polygon points="200,228 245,254 245,306 200,332 155,306 155,254" fill="url(#sj-ice)" style={{ opacity: iceFill }} />
      <m.path d="M200 228 L200 332 M155 254 L245 306 M245 254 L155 306" stroke="#f8fcff" strokeWidth="1.2" fill="none" style={{ opacity: facet }} />
      <Line v={ice} d="M200 228 L245 254 L245 306 L200 332 L155 306 L155 254 Z" />
      <m.text x="276" y="250" fontSize="80" fontWeight="900" fill="#eaf0f7" style={{ opacity: q, fontFamily: "var(--font-serif)" }}>
        ？
      </m.text>
      <Line v={dot} d="M330 232 A16 16 0 1 1 298 232 A16 16 0 1 1 330 232" w={5} color="#eaf0f7" />
      <Line v={b} d="M200 332 L200 480" />
    </>
  );
}

/** 3. 液・星場：地下水匯成河，兩側的水滴流進來交會；旁邊是星空下的銀幕 */
function SceneConverge({ v }: { v: MotionValue<number> }) {
  const main = useSeg(v, 0, 1);
  const tribs = useSeg(v, 0.1, 0.5);
  const flow = useSeg(v, 0.5, 0.6);
  const band = useSeg(v, 0.5, 1);
  const meet = useSeg(v, 0.45, 0.55);
  const screen = useSeg(v, 0.55, 0.72);
  const L = "M10 110 C80 140 160 190 200 240";
  const R = "M390 80 C320 130 240 190 200 240";
  return (
    <>
      {[
        [60, 40],
        [120, 70],
        [300, 30],
        [350, 150],
        [40, 220],
        [330, 230],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#eaf0f7" className="journey-twinkle" style={{ animationDelay: `${i * 0.7}s` }} />
      ))}
      <Line v={tribs} d={L} w={2} fade={0.85} />
      <Line v={tribs} d={R} w={2} fade={0.85} />
      <m.g style={{ opacity: flow }} fill="none" stroke="#ffffff" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="5 30">
        <path d={L} className="journey-flow" />
        <path d={R} className="journey-flow" style={{ animationDelay: "1.5s" }} />
      </m.g>
      <Line v={band} d="M200 240 C218 330 186 400 200 480" w={16} color="#38bdf8" fade={0.22} />
      <Line v={main} d="M200 0 C200 80 182 150 200 240 C218 330 186 400 200 480" />
      <m.g style={{ opacity: meet }}>
        <Ripples cx={176} cy={240} rx={64} ry={12} n={2} dur={3} />
        <Ripples cx={224} cy={240} rx={64} ry={12} n={2} dur={3.4} />
      </m.g>
      {/* 星空下的銀幕與觀眾 */}
      <m.g style={{ opacity: screen }}>
        <rect x="282" y="352" width="96" height="54" rx="3" fill="#bae6fd" fillOpacity=".14" stroke="#bae6fd" strokeOpacity=".6" />
        <path d="M296 406 L292 432 M364 406 L368 432" stroke="#5b86ad" strokeWidth="1.5" />
        {[292, 306, 320, 334, 348, 362].map((x, i) => (
          <circle key={x} cx={x} cy={446 + (i % 2) * 6} r="3" fill="#eaf0f7" fillOpacity=".5" />
        ))}
      </m.g>
    </>
  );
}

/** 4. 傍？：河流分岔，水線選了其中一條；另一條上也有別的水滴 */
function SceneFork({ v }: { v: MotionValue<number> }) {
  const a = useSeg(v, 0, 0.3);
  const node = useSeg(v, 0.26, 0.34);
  const q = useSeg(v, 0.24, 0.38);
  const chosen = useSeg(v, 0.3, 1);
  const other = useSeg(v, 0.3, 0.8);
  const others = useSeg(v, 0.6, 0.72);
  return (
    <>
      <Line v={a} d="M200 0 L200 150" />
      <Line v={other} d="M200 150 C140 208 92 268 82 338 C74 398 92 440 70 478" w={2} fade={0.35} />
      <Line v={chosen} d="M200 150 C262 205 302 262 282 330 C266 392 200 410 200 480" />
      <m.circle cx="200" cy="150" r="14" fill="#bae6fd" fillOpacity=".25" style={{ opacity: node }} />
      <m.g style={{ opacity: others }} fill="#bae6fd" fillOpacity=".55">
        <circle cx="112" cy="236" r="5" />
        <circle cx="86" cy="320" r="4" />
        <circle cx="270" cy="290" r="4" />
      </m.g>
      <m.text x="222" y="126" fontSize="64" fontWeight="900" fill="#eaf0f7" style={{ opacity: q, fontFamily: "var(--font-serif)" }}>
        ？
      </m.text>
    </>
  );
}

/** 5. 佮～：出海口。一條往海、一條回到港灣（燈塔） */
function SceneSea({ v }: { v: MotionValue<number> }) {
  const a = useSeg(v, 0, 0.45);
  const harbor = useSeg(v, 0.3, 0.6);
  const light = useSeg(v, 0.5, 0.62);
  const sea = useSeg(v, 0.45, 0.6);
  const w0 = useSeg(v, 0.45, 0.7);
  const w1 = useSeg(v, 0.53, 0.78);
  const w2 = useSeg(v, 0.61, 0.86);
  const w3 = useSeg(v, 0.69, 0.94);
  return (
    <>
      <m.rect x="0" y="318" width="400" height="162" fill="url(#sj-sea)" style={{ opacity: sea }} />
      <Line v={a} d="M200 0 C200 80 212 140 200 200 C190 250 200 280 200 326" />
      <Line v={harbor} d="M201 252 C160 262 120 286 98 316" w={2} />
      <m.g style={{ opacity: light }}>
        <path d="M80 322 L85 286 L93 286 L98 322 Z" fill="#eaf0f7" fillOpacity=".75" />
        <circle cx="89" cy="280" r="14" fill="#fde68a" fillOpacity=".25" className="journey-twinkle" />
        <circle cx="89" cy="281" r="4" fill="#fde68a" />
      </m.g>
      <Line v={w0} d={wave(330, 20, 380)} w={2.5} color="#bae6fd" />
      <Line v={w1} d={wave(364, 20, 380, 6)} w={2} color="#7dd3fc" fade={0.8} />
      <Line v={w2} d={wave(398, 20, 380, 5)} w={2} color="#7dd3fc" fade={0.6} />
      <Line v={w3} d={wave(432, 20, 380, 4)} w={1.5} color="#7dd3fc" fade={0.4} />
    </>
  );
}

/** 霧氣（沿用首頁 .states-mist / .states-sway 動畫） */
const MIST = [
  { x: 200, amp: 14, w: 16, o: 0.5, delay: 0, dur: 6.5 },
  { x: 166, amp: 10, w: 11, o: 0.42, delay: 1.6, dur: 7.2 },
  { x: 236, amp: 12, w: 12, o: 0.42, delay: 3.1, dur: 6.8 },
  { x: 140, amp: 8, w: 8, o: 0.3, delay: 4.4, dur: 7.8 },
  { x: 262, amp: 8, w: 9, o: 0.3, delay: 2.4, dur: 8 },
];

/** 6. 氣：水氣升起、聚成雲，凝成下一滴雨；落下的漣漪散成兩個展區的顏色 */
function SceneRain({ v }: { v: MotionValue<number> }) {
  const mist = useSeg(v, 0, 0.25);
  const cloud = useSeg(v, 0.15, 0.4);
  const cloudS = useTransform(v, [0.15, 0.4], [1.3, 1]);
  const trail = useSeg(v, 0.4, 0.72);
  const dropY = useTransform(v, [0.4, 0.72], [150, 330]);
  const dropO = useTransform(v, [0.38, 0.42, 0.7, 0.74], [0, 1, 1, 0]);
  const ripple = useSeg(v, 0.72, 0.8);
  const zonesOn = useSeg(v, 0.8, 0.92);
  return (
    <>
      <m.g style={{ opacity: mist }} fill="none" stroke="#e2e8f0" strokeLinecap="round" filter="url(#sj-blur)">
        {MIST.map((w, i) => (
          <g key={i} className="states-mist" style={{ animationDelay: `${w.delay}s`, animationDuration: `${w.dur}s` }}>
            <g className="states-sway" style={{ animationDelay: `${w.delay * 0.7}s` }}>
              <path d={`M${w.x} 200 c-${w.amp} -24 ${w.amp} -46 0 -70 c-${w.amp} -24 ${w.amp} -46 0 -70`} strokeWidth={w.w} strokeOpacity={w.o} />
            </g>
          </g>
        ))}
      </m.g>
      <m.g style={{ opacity: cloud, scale: cloudS }} fill="#d5dee9" filter="url(#sj-blur)">
        <ellipse cx="200" cy="112" rx="96" ry="28" fillOpacity=".35" />
        <ellipse cx="166" cy="100" rx="50" ry="24" fillOpacity=".3" />
        <ellipse cx="238" cy="98" rx="56" ry="26" fillOpacity=".3" />
      </m.g>
      <ellipse cx="200" cy="340" rx="200" ry="44" fill="url(#sj-pool)" />
      <Line v={trail} d="M200 150 L200 330" w={2} fade={0.5} />
      <m.g style={{ opacity: ripple }}>
        <Ripples cx={200} cy={336} rx={120} ry={20} />
      </m.g>
      <m.g style={{ opacity: zonesOn }}>
        <Ripples cx={118} cy={356} rx={84} ry={15} n={2} color={gia.color} dur={4} />
        <Ripples cx={282} cy={356} rx={84} ry={15} n={2} color={siu.color} dur={4.4} />
      </m.g>
      <m.g style={{ x: 200, y: dropY, opacity: dropO }}>
        <path d={DROP} fill="#e0f2fe" />
      </m.g>
    </>
  );
}

const STAGES: Stage[] = [
  {
    id: "fall",
    tag: "Start · 起點",
    lead: "一滴水從天而降",
    text: "落下的那一刻，漣漪一圈圈推開。它還不知道自己會落在哪裡，也還不知道，這是一段尋找歸屬的旅程。",
    Scene: SceneFall,
  },
  {
    id: "where",
    tag: `固 Solid · 落地 · 涯 ${gia.roman}`,
    intro: {
      title: "留在原地",
      body: "「涯」是水的邊界，也是天涯。水落到土地上，被承接、停住、慢慢凝聚；人也是在一片土地上，才開始有了形狀。這一段談家、身份與土地認同。",
    },
    char: "佗",
    mark: "？",
    roman: "tó",
    gloss: "哪裡",
    lead: "水滴落到土地上",
    text: "一滴水從天而降，落在這片土地上，和它有了連結。可心裡同時浮出一個問號：「我佇佗位？」這份連結從何而來？我又該怎麼面對它？「佗」本身，就是一個問號。",
    link: { href: `${zonePath(gia)}#to`, label: `走進「佗？」：展區「${gia.char}」第一個空間` },
    Scene: SceneWhere,
  },
  {
    id: "stay",
    tag: `固 Solid · 落地 · 涯 ${gia.roman}`,
    char: "佇",
    mark: "。",
    roman: "tī",
    gloss: "在、停留",
    lead: "回望，確定歸屬",
    text: "回頭看那個問號。在這裡住下、生活，才確定自己與土地的歸屬感從何而來，長出對土地的認同。水慢慢凝住，像一塊安靜的冰——問號落成了句點：我在這裡。",
    link: { href: `${zonePath(gia)}#ti`, label: `走進「佇。」：展區「${gia.char}」第二個空間` },
    Scene: SceneStay,
  },
  {
    id: "converge",
    tag: "液 Liquid · 流動 · 星場",
    char: "液",
    roman: "Liquid",
    gloss: "開始流動",
    lead: "匯流",
    text: "水滴被土地吸收，滲成地下水，再流進河川，開始流動。星場位在兩個展區之間，星空下的放映、市集與演出，讓原本各自流動的人群在此交會——一個人的漣漪，碰到了另一個人的漣漪。",
    link: { href: "/program", label: "看節目時間表" },
    Scene: SceneConverge,
  },
  {
    id: "fork",
    tag: `氣 Gas · 滲透 · 泅 ${siu.roman}`,
    intro: {
      title: "無所不在",
      body: "「泅」是台語的游泳。在關係的水裡，我們都還在學怎麼換氣。關係像水氣，看不見，卻滲進每一次呼吸。這一段談親情與友情。",
    },
    char: "傍",
    mark: "？",
    roman: "pn̄g",
    gloss: "倚靠、依傍",
    lead: "分岔口的選擇",
    text: "河裡不只一滴水。我們和其他水滴一起往下游，一路遇到分岔口；每一個分岔口，都是自己做出的決定——想成為什麼樣的人。在迷茫中彼此依傍，卻仍憑自由意志往前。這一次問的不是土地，而是人。",
    link: { href: `${zonePath(siu)}#png`, label: `走進「傍？」：展區「${siu.char}」第一個空間` },
    Scene: SceneFork,
  },
  {
    id: "sea",
    tag: `氣 Gas · 滲透 · 泅 ${siu.roman}`,
    char: "佮",
    mark: "～",
    roman: "kah",
    gloss: "和、與",
    lead: "出海口：進可攻，退可守",
    text: "游到出海口，知道自己選了什麼。可以帶著勇氣出發，往更廣闊的海洋探索、闖蕩；也能回到這個已經讓你安心的出海口。",
    link: { href: `${zonePath(siu)}#kah`, label: `走進「佮～」：展區「${siu.char}」第二個空間` },
    Scene: SceneSea,
    mistOut: true,
  },
  {
    id: "rain",
    tag: "氣 Gas · 無所不在",
    char: "氣",
    roman: "Gas",
    gloss: "看不見的",
    lead: "凝成下一滴雨",
    text: "水蒸散成氣，看不見，卻滲進每一次呼吸——關係就是這樣。這不是結算：水氣終會凝成下一滴雨，再落下，再泛起漣漪。",
    Scene: SceneRain,
  },
];

/** 兩格之間的連接線（桌機）：flex-1 撐滿插圖上下的空間，跟著捲動往下長 */
function Connector({ v, kind }: { v: MotionValue<number>; kind: "line" | "mist" | "none" }) {
  return (
    <div aria-hidden className="relative hidden min-h-8 w-[3px] flex-1 md:block">
      {kind !== "none" && (
        <m.div
          style={{ scaleY: v, originY: 0 }}
          className={
            kind === "mist"
              ? "absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(226,232,240,.55)_0_4px,transparent_4px_12px)]"
              : "absolute inset-0 rounded-full bg-[#bae6fd] shadow-[0_0_8px_rgba(56,189,248,.8)]"
          }
        />
      )}
    </div>
  );
}

/** 是否為 md 以上（桌機版面） */
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return wide;
}

function StageBlock({ s, first, last, mistIn, preview }: { s: Stage; first: boolean; last: boolean; mistIn: boolean; preview?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.75"] });
  // 關閉動態時，所有畫面直接畫完
  const reduce = useReducedMotion();
  const done = useMotionValue(1);
  const p = reduce ? done : scrollYProgress;

  // 桌機：上方連接線 → 插圖 → 下方連接線；手機沒有連接線，插圖在每格最上面，一進場就開始畫
  const wide = useWide();
  const top = useSeg(p, 0, 0.2);
  const draw = useSeg(p, wide ? 0.2 : 0, wide ? 0.75 : 0.42);
  const bottom = useSeg(p, 0.75, 1);
  const textO = useTransform(p, [0, 0.18], [0, 1]);
  const textY = useTransform(p, [0, 0.18], [24, 0]);
  const rail = useTransform(p, [0, 1], [0, 1]);

  const Scene = s.Scene;
  return (
    <div ref={ref} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-4 md:block">
      {/* 手機：左側軌道 */}
      <div aria-hidden className={`relative md:hidden ${first ? "mt-10" : ""} ${last ? "mb-[45%]" : ""}`}>
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
        <m.div
          style={{ scaleY: rail, originY: 0 }}
          className={
            mistIn
              ? "absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,rgba(226,232,240,.6)_0_4px,transparent_4px_12px)]"
              : "absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 rounded-full bg-[#bae6fd] shadow-[0_0_8px_rgba(56,189,248,.8)]"
          }
        />
      </div>

      <div className="grid md:min-h-[100svh] md:grid-cols-2 md:gap-x-16">
        {/* 水線與插圖 */}
        <div className="flex flex-col items-center pt-10 md:order-2 md:pt-0">
          <Connector v={top} kind={first ? "none" : mistIn ? "mist" : "line"} />
          <svg
            aria-hidden
            viewBox="0 0 400 480"
            className="block h-auto w-full max-w-[240px] overflow-visible [filter:drop-shadow(0_0_6px_rgba(56,189,248,.45))] md:max-w-[min(400px,34vw)]"
          >
            <Scene v={draw} />
          </svg>
          <Connector v={bottom} kind={last ? "none" : s.mistOut ? "mist" : "line"} />
        </div>

        {/* 文字 */}
        <m.div style={{ opacity: textO, y: textY }} className="pb-16 pt-6 md:order-1 md:self-center md:py-24">
          <div className="max-w-md">
            <p className="eyebrow">{s.tag}</p>
            {s.intro && (
              <div className="mt-4 border-l-2 border-glow/40 pl-4">
                <p className="font-serif text-lg font-bold tracking-wide text-moon md:text-xl">{s.intro.title}</p>
                <p className="mt-1.5 text-sm leading-[1.9] text-mist/80 md:text-[15px]">{s.intro.body}</p>
              </div>
            )}
            {s.char && (
              <p className="mt-3 flex items-end gap-3">
                <span className="font-serif text-[64px] font-black leading-none text-moon md:text-[96px]">
                  {s.char}
                  {s.mark && <span className="text-glow">{s.mark}</span>}
                </span>
                <span className="pb-2 font-mono text-xs tracking-[0.2em] text-dim md:text-sm">
                  {s.roman}・{s.gloss}
                </span>
              </p>
            )}
            <h3 className={`font-serif font-bold text-glow ${s.char ? "mt-4 text-xl md:text-2xl" : "mt-3 text-2xl md:text-3xl"}`}>{s.lead}</h3>
            <p className="mt-3 text-[15px] leading-[1.9] text-mist/85 md:text-base">{s.text}</p>
            {s.link && (
              <Link
                href={preview ? previewHref(s.link.href) : s.link.href}
                className="group mt-5 inline-flex min-h-11 items-center gap-1.5 border-b-2 border-glow text-sm font-bold text-glow hover:border-moon hover:text-moon md:text-base"
              >
                {s.link.label}
                <ArrowRight aria-hidden size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </m.div>
      </div>
    </div>
  );
}

/* 固定亂數：星星每次渲染都一樣（避免 SSR / CSR 不一致） */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = rng(7);
const STARS = Array.from({ length: 80 }, () => ({ x: r1() * 100, y: r1() * 100, s: 1 + r1() * 2, d: r1() * 5, o: 0.25 + r1() * 0.5 }));

/** preview：Beta 預覽頁（/themes_dev）用，展區連結改連到 _dev 版本 */
export default function StoryJourney({ labelledBy, preview }: { labelledBy?: string; preview?: boolean }) {
  return (
    <section aria-labelledby={labelledBy} className="relative mt-10 overflow-hidden md:mt-4">
      {/* 背景：夜空（上下淡入頁面底色） */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,#071322_6%,#0b192c_50%,#071322_94%,transparent_100%)]" />
        {STARS.map((s, i) => (
          <span
            key={i}
            className="journey-twinkle absolute rounded-full bg-moon"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDelay: `${s.d}s` }}
          />
        ))}
      </div>

      {/* 全部插圖共用的漸層與濾鏡 */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <radialGradient id="sj-pool" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#38bdf8" stopOpacity=".4" />
            <stop offset="1" stopColor="#0b192c" stopOpacity="0" />
          </radialGradient>
          {/* 土層：中間上方最濃，往左右與下方淡出，不留硬邊 */}
          <radialGradient id="sj-soil" cx=".5" cy="0" r=".75" gradientTransform="translate(.5 0) scale(.7 1) translate(-.5 0)">
            <stop offset="0" stopColor="#1d3d5c" stopOpacity=".6" />
            <stop offset="1" stopColor="#12304d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sj-ice" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f8fcff" />
            <stop offset=".55" stopColor="#c7e8fb" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
          <radialGradient id="sj-sea" cx=".5" cy="0" r=".7" gradientTransform="translate(.5 0) scale(.6 1) translate(-.5 0)">
            <stop offset="0" stopColor="#0891b2" stopOpacity=".4" />
            <stop offset="1" stopColor="#0b192c" stopOpacity="0" />
          </radialGradient>
          <filter id="sj-blur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
      </svg>

      <div className="container-x relative">
        {STAGES.map((s, i) => (
          <StageBlock key={s.id} s={s} first={i === 0} last={i === STAGES.length - 1} mistIn={!!STAGES[i - 1]?.mistOut} preview={preview} />
        ))}
      </div>

    </section>
  );
}
