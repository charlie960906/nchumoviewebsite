"use client";

import { useRef } from "react";
import { m, useMotionTemplate, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import type { Zone } from "@/lib/zones";

/**
 * 展區頁兩個空間之間的過場。泅、涯共用同一副骨架：
 *   場景 A（第一個空間）→ 過場（第一個空間最後做的那件事）→ 場景 B（第二個空間）
 * 往下捲時畫面釘住、鏡頭往 A 裡推進，B 從稍遠處拉近。
 * 大字的「亻」全程不動——人還是同一個人，只有右半邊換了：
 *   泅（氣）：傍？→ 佮～。把回答放進漂流瓶，順著選的那條河漂到出海口；「旁」化霧上飄，「合」從霧裡凝聚。
 *   涯（固）：佗？→ 佇。倒出情緒竹籤、只留下幾支帶進家門；「它」像水一樣往下流走，「宁」從上方落下凝住，屋頂（宀）先蓋上。
 */

type Passage = {
  /** 第一個空間的色調；第二個空間用展區代表色 */
  from: string;
  /** 右半邊的換法：氣＝霧散霧聚；固＝往下流走、由上而下凝住 */
  morph: "gas" | "solid";
  hint: string;
  /** 兩段旁白：離開第一個空間、抵達第二個空間 */
  leave: string;
  arrive: string;
  A: () => React.ReactNode;
  B: () => React.ReactNode;
  /** 過場：第一個空間最後做的那件事 */
  Bridge: (props: { p: MotionValue<number> }) => React.ReactNode;
};

const DUSK = "#F2A86F";
const NIGHT_GREY = "#9FB3C8";
const LAMP = "#F5C778";

const PASSAGES: Record<Zone["slug"], Passage> = {
  siu: {
    from: DUSK,
    morph: "gas",
    hint: "往下捲，讓漂流瓶帶你走",
    leave: "在晝夜交界的分岔口，把回答放進漂流瓶。",
    arrive: "游到出海口——帶著勇氣出發，也知道隨時能回來。",
    A: DuskFork,
    B: Estuary,
    Bridge: BottleBridge,
  },
  gia: {
    from: NIGHT_GREY,
    morph: "solid",
    hint: "往下捲，放下竹籤",
    leave: "最近的你，正揹著什麼前行？",
    arrive: "放下了一些，留下了一些——我佇遮。",
    A: Wander,
    B: LivingRoom,
    Bridge: StickBridge,
  },
};

export default function RoomPassage({ z }: { z: Zone }) {
  return <PassageInner z={z} cfg={PASSAGES[z.slug]} />;
}

/* 字的左右兩半：亻 留著，右半邊交換 */
const LEFT = "linear-gradient(to right, #000 37%, transparent 45%)";
const RIGHT = "linear-gradient(to right, transparent 37%, #000 45%)";
const mask = (img: string) => ({ WebkitMaskImage: img, maskImage: img });

function PassageInner({ z, cfg }: { z: Zone; cfg: Passage }) {
  const [a, b] = z.rooms;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  if (reduce) return <StaticPassage z={z} cfg={cfg} />;
  return (
    <section ref={ref} aria-label={`從「${a.char}」走到「${b.char}」`} className="relative mt-24 h-[280vh] md:mt-28">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Stage p={p} z={z} cfg={cfg} />
      </div>
    </section>
  );
}

function Stage({ p, z, cfg }: { p: MotionValue<number>; z: Zone; cfg: Passage }) {
  const [a, b] = z.rooms;
  const { A, B, Bridge } = cfg;

  /* 鏡頭：往 A 裡推進、淡出；B 從稍遠處拉近 */
  const aScale = useTransform(p, [0.08, 0.55], [1, 1.45]);
  const aOpacity = useTransform(p, [0.36, 0.52], [1, 0]);
  const bScale = useTransform(p, [0.42, 0.85], [1.18, 1]);
  const bOpacity = useTransform(p, [0.44, 0.6], [0, 1]);

  /* 大字顏色：第一個空間的色調 → 展區色（不發光） */
  const color = useTransform(p, [0.3, 0.66], [cfg.from, z.color]);
  const glyphScale = useTransform(p, [0, 0.5, 1], [1, 0.94, 1]);
  /* 標點交換 */
  const markOut = useTransform(p, [0.28, 0.44], [1, 0]);
  const markIn = useTransform(p, [0.54, 0.68], [0, 1]);

  /* 旁白 */
  const leaveOpacity = useTransform(p, [0.04, 0.12, 0.28, 0.36], [0, 1, 1, 0]);
  const arriveOpacity = useTransform(p, [0.66, 0.76], [0, 1]);
  const arriveY = useTransform(p, [0.66, 0.76], [16, 0]);
  const hintOpacity = useTransform(p, [0, 0.06], [1, 0]);

  /* 底部進度：空間 1 → 空間 2 */
  const progress = useTransform(p, [0.1, 0.8], [0, 1]);
  const dotA = useTransform(p, [0.3, 0.46], [1, 0.4]);
  const dotB = useTransform(p, [0.5, 0.66], [0.4, 1]);

  return (
    <>
      {/* 場景 */}
      <m.div aria-hidden className="absolute inset-0" style={{ scale: aScale, opacity: aOpacity }}>
        <A />
      </m.div>
      <m.div aria-hidden className="absolute inset-0" style={{ scale: bScale, opacity: bOpacity }}>
        <B />
      </m.div>
      {/* 上下淡入站點底色，跟前後段落接得起來 */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-night to-transparent" />

      {/* 過場 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Bridge p={p} />
      </div>

      {/* 前景：大字與旁白 */}
      <div className="container-x relative flex h-full flex-col items-center justify-center text-center">
        <p className="eyebrow text-mist/80">Space 1 → Space 2</p>

        <m.div className="relative mt-4 select-none font-serif font-bold leading-none" style={{ color, scale: glyphScale, fontSize: "clamp(150px, 36vw, 340px)" }}>
          <span className="invisible" aria-hidden>
            {a.char}
          </span>
          <span aria-hidden className="absolute inset-0" style={mask(LEFT)}>
            {a.char}
          </span>
          {cfg.morph === "gas" ? <GasHalves p={p} a={a.char} b={b.char} /> : <SolidHalves p={p} a={a.char} b={b.char} />}
          {/* 標點：？ → ～／。 */}
          <m.span aria-hidden className="absolute bottom-[0.08em] left-full pl-[0.06em] text-[0.32em]" style={{ opacity: markOut }}>
            {a.mark}
          </m.span>
          <m.span aria-hidden className="absolute bottom-[0.08em] left-full pl-[0.06em] text-[0.32em]" style={{ opacity: markIn }}>
            {b.mark}
          </m.span>
        </m.div>

        <div className="relative mt-8 h-16 w-full max-w-xl md:mt-10">
          <m.p className="prose-poem absolute inset-x-0 top-0 font-serif text-lg text-moon md:text-xl" style={{ opacity: leaveOpacity }}>
            {cfg.leave}
          </m.p>
          <m.p className="prose-poem absolute inset-x-0 top-0 font-serif text-lg text-moon md:text-xl" style={{ opacity: arriveOpacity, y: arriveY }}>
            {cfg.arrive}
          </m.p>
          <m.p className="absolute inset-x-0 top-0 text-sm tracking-widest text-dim" style={{ opacity: hintOpacity }}>
            {cfg.hint}
          </m.p>
        </div>

        {/* 進度 */}
        <div aria-hidden className="absolute inset-x-0 bottom-10 flex items-center justify-center gap-4 font-serif text-lg md:bottom-14">
          <m.span style={{ opacity: dotA, color: cfg.from }}>{a.char}</m.span>
          <span className="relative h-px w-40 bg-mist/20 md:w-56">
            <m.span className="absolute inset-y-0 left-0 w-full origin-left" style={{ scaleX: progress, background: `linear-gradient(to right, ${cfg.from}, ${z.color})` }} />
          </span>
          <m.span style={{ opacity: dotB, color: z.color }}>{b.char}</m.span>
        </div>
      </div>
    </>
  );
}

/** 氣：旁 化成霧往上飄散，合 從霧裡凝聚 */
function GasHalves({ p, a, b }: { p: MotionValue<number>; a: string; b: string }) {
  const outOpacity = useTransform(p, [0.28, 0.46], [1, 0]);
  const outY = useTransform(p, [0.28, 0.46], [0, -36]);
  const outBlur = useTransform(p, [0.28, 0.46], [0, 10]);
  const outFilter = useMotionTemplate`blur(${outBlur}px)`;
  const inOpacity = useTransform(p, [0.5, 0.68], [0, 1]);
  const inY = useTransform(p, [0.5, 0.68], [36, 0]);
  const inBlur = useTransform(p, [0.5, 0.68], [10, 0]);
  const inFilter = useMotionTemplate`blur(${inBlur}px)`;
  return (
    <>
      <m.span aria-hidden className="absolute inset-0" style={{ ...mask(RIGHT), opacity: outOpacity, y: outY, filter: outFilter }}>
        {a}
      </m.span>
      <m.span aria-hidden className="absolute inset-0" style={{ ...mask(RIGHT), opacity: inOpacity, y: inY, filter: inFilter }}>
        {b}
      </m.span>
    </>
  );
}

/** 固：它 像水一樣由上往下流走；宁 從上方落下、由上而下凝住（屋頂先蓋上），最後輕輕落定 */
function SolidHalves({ p, a, b }: { p: MotionValue<number>; a: string; b: string }) {
  // 流走：上緣的透明帶一路往下推，字同時往下滑、拉長
  const drain = useTransform(p, [0.26, 0.46], [-20, 100]);
  const drainEdge = useTransform(drain, (v) => v + 20);
  const outMask = useMotionTemplate`linear-gradient(to bottom, transparent ${drain}%, #000 ${drainEdge}%)`;
  const outY = useTransform(p, [0.26, 0.46], [0, 40]);
  const outScaleY = useTransform(p, [0.26, 0.46], [1, 1.12]);
  // 凝住：由上而下顯現，同時從上方落下、最後落定
  const fill = useTransform(p, [0.5, 0.68], [-20, 100]);
  const fillEdge = useTransform(fill, (v) => v + 20);
  const inMask = useMotionTemplate`linear-gradient(to bottom, #000 ${fill}%, transparent ${fillEdge}%)`;
  const inY = useTransform(p, [0.5, 0.66, 0.7], [-48, 4, 0]);
  return (
    <>
      <span aria-hidden className="absolute inset-0" style={mask(RIGHT)}>
        <m.span className="absolute inset-0 origin-top" style={{ WebkitMaskImage: outMask, maskImage: outMask, y: outY, scaleY: outScaleY }}>
          {a}
        </m.span>
      </span>
      <span aria-hidden className="absolute inset-0" style={mask(RIGHT)}>
        <m.span className="absolute inset-0" style={{ WebkitMaskImage: inMask, maskImage: inMask, y: inY }}>
          {b}
        </m.span>
      </span>
    </>
  );
}

/* ───────── 過場 ───────── */

/** 泅：紗幔霧掃過（氣氛），漂流瓶裝著回答，順著選的那條河漂向夕陽，霧散後漂出海 */
function BottleBridge({ p }: { p: MotionValue<number> }) {
  const veil1 = useTransform(p, [0.2, 0.48, 0.74], ["-110%", "0%", "110%"]);
  const veil2 = useTransform(p, [0.24, 0.5, 0.78], ["110%", "5%", "-115%"]);
  const veil3 = useTransform(p, [0.28, 0.5, 0.7], ["-80%", "-5%", "90%"]);
  const veilOpacity = useTransform(p, [0.2, 0.4, 0.6, 0.78], [0, 0.85, 0.85, 0]);

  // 河上：從右下往夕陽漂、越漂越遠；海上：從近處漂向水平線
  const left = useTransform(p, [0.04, 0.44, 0.45, 0.56, 1], ["86%", "68%", "68%", "84%", "72%"]);
  const top = useTransform(p, [0.04, 0.44, 0.45, 0.56, 1], ["90%", "68%", "68%", "92%", "66%"]);
  const scale = useTransform(p, [0.04, 0.44, 0.45, 0.56, 1], [1, 0.45, 0.45, 0.95, 0.4]);
  const opacity = useTransform(p, [0, 0.04, 0.38, 0.45, 0.56, 0.64], [0, 1, 1, 0, 0, 1]);
  const rotate = useTransform(p, (v) => Math.sin(v * 70) * 7 - 8);

  return (
    <>
      <m.div className="absolute inset-0" style={{ opacity: veilOpacity }}>
        <m.div className="absolute -inset-y-[10%] left-0 w-[95%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(234_240_247/0.32),transparent)] blur-2xl" style={{ x: veil1 }} />
        <m.div className="absolute -inset-y-[20%] right-0 w-[85%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(213_222_233/0.26),transparent)] blur-3xl" style={{ x: veil2 }} />
        <m.div className="absolute inset-y-[15%] left-[10%] w-[80%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(140_196_236/0.22),transparent)] blur-2xl" style={{ x: veil3 }} />
      </m.div>
      <m.div className="absolute w-16 -translate-x-1/2 -translate-y-1/2 md:w-24" style={{ left, top, scale, opacity, rotate }}>
        <Bottle />
      </m.div>
    </>
  );
}

function Bottle() {
  return (
    <svg viewBox="0 0 96 44" className="h-auto w-full overflow-visible">
      <ellipse cx="46" cy="38" rx="40" ry="5" fill="#8CC4EC" opacity=".18" />
      {/* 瓶身 */}
      <path d="M8 14 C8 7 12 5 20 5 L58 5 C64 5 66 9 70 12 L78 14 L78 26 L70 28 C66 31 64 35 58 35 L20 35 C12 35 8 33 8 26 Z" fill="#bfe3f7" fillOpacity=".22" stroke="#EAF0F7" strokeOpacity=".75" strokeWidth="1.6" />
      {/* 捲起來的回答 */}
      <rect x="18" y="13" width="40" height="14" rx="7" fill="#f4ead6" opacity=".92" />
      <path d="M24 18 H50 M24 22 H44" stroke="#b9a988" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M38 13 V27" stroke="#c0392b" strokeOpacity=".7" strokeWidth="1.6" />
      {/* 軟木塞 */}
      <rect x="78" y="14.5" width="9" height="11" rx="2" fill="#b98a5a" />
      <path d="M14 10 C24 8 40 8 58 9" stroke="#fff" strokeOpacity=".5" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** 涯：瓶裡的情緒竹籤被倒出，一支支落下蓋滿畫面、掉進大桶；瓶裡留下三支，跟著走進家門 */
const STICK_COLORS = ["#e05a4f", "#e8a33d", "#e6d15a", "#6fb36f", "#5a9fd4", "#9b7cc9", "#c7cdd6"];
/** 固定的偽亂數，讓伺服器與瀏覽器算出同一組竹籤 */
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const SHOWER = Array.from({ length: 46 }, (_, i) => ({
  // 取整，避免伺服器與瀏覽器的小數位數不同造成 hydration 不一致
  x: Math.round(rand(i, 1) * 1000) / 10,
  start: Math.round((0.24 + rand(i, 2) * 0.24) * 1000) / 1000,
  len: Math.round((0.14 + rand(i, 3) * 0.06) * 1000) / 1000,
  tilt: Math.round((rand(i, 4) - 0.5) * 50),
  spin: Math.round((rand(i, 5) - 0.5) * 70),
  h: Math.round(110 + rand(i, 6) * 80),
  color: STICK_COLORS[i % STICK_COLORS.length],
}));
const JAR = [
  { x: 30, r: -14, c: STICK_COLORS[0], keep: false },
  { x: 38, r: -6, c: STICK_COLORS[4], keep: true },
  { x: 45, r: -2, c: STICK_COLORS[2], keep: false },
  { x: 50, r: 3, c: STICK_COLORS[5], keep: false },
  { x: 56, r: 7, c: STICK_COLORS[3], keep: true },
  { x: 62, r: 12, c: STICK_COLORS[6], keep: false },
  { x: 47, r: -9, c: STICK_COLORS[1], keep: true },
  { x: 66, r: 16, c: STICK_COLORS[0], keep: false },
];

function StickBridge({ p }: { p: MotionValue<number> }) {
  const tilt = useTransform(p, [0.18, 0.3, 0.44, 0.56], [0, -38, -38, 0]);
  const lift = useTransform(p, [0.2, 0.34], [0, 1]);
  return (
    <>
      {SHOWER.map((s, i) => (
        <FallingStick key={i} p={p} s={s} />
      ))}
      {/* 隨身的小瓶 */}
      <m.div className="absolute bottom-[12%] right-[6%] w-16 origin-bottom md:right-[10%] md:w-24" style={{ rotate: tilt }}>
        <svg viewBox="0 0 100 150" className="h-auto w-full overflow-visible">
          {JAR.map((j, i) => (
            <JarStick key={i} j={j} lift={lift} />
          ))}
          <path d="M22 50 L22 132 C22 141 28 146 37 146 L63 146 C72 146 78 141 78 132 L78 50" fill="#bfe3f7" fillOpacity=".1" stroke="#EAF0F7" strokeOpacity=".7" strokeWidth="2" />
          <rect x="18" y="42" width="64" height="10" rx="3" fill="none" stroke="#EAF0F7" strokeOpacity=".7" strokeWidth="2" />
          <path d="M30 60 V128" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </m.div>
    </>
  );
}

function JarStick({ j, lift }: { j: (typeof JAR)[number]; lift: MotionValue<number> }) {
  const y = useTransform(lift, [0, 1], [0, j.keep ? 0 : -60]);
  const opacity = useTransform(lift, [0, 0.7, 1], [1, j.keep ? 1 : 0.6, j.keep ? 1 : 0]);
  return (
    <m.g style={{ y, opacity }}>
      <g transform={`rotate(${j.r} ${j.x} 140)`}>
        <rect x={j.x - 2} y="20" width="4" height="120" rx="2" fill="#d9c49a" />
        <rect x={j.x - 3} y="14" width="6" height="26" rx="3" fill={j.c} />
      </g>
    </m.g>
  );
}

function FallingStick({ p, s }: { p: MotionValue<number>; s: (typeof SHOWER)[number] }) {
  const y = useTransform(p, [s.start, s.start + s.len], ["-30vh", "125vh"]);
  const rotate = useTransform(p, [s.start, s.start + s.len], [s.tilt, s.tilt + s.spin]);
  const opacity = useTransform(p, [s.start - 0.001, s.start, s.start + s.len, s.start + s.len + 0.001], [0, 1, 1, 0]);
  return (
    <m.div className="absolute top-0" style={{ left: `${s.x}%`, y, rotate, opacity }}>
      <div className="relative w-[5px] rounded-full bg-[#d9c49a] md:w-[6px]" style={{ height: s.h }}>
        <div className="absolute inset-x-[-1px] top-0 h-[22%] rounded-full" style={{ background: s.color }} />
      </div>
    </m.div>
  );
}

/** 減少動態：不釘住、不轉場，直接並排兩個空間 */
function StaticPassage({ z, cfg }: { z: Zone; cfg: Passage }) {
  const [a, b] = z.rooms;
  return (
    <section aria-label={`從「${a.char}」走到「${b.char}」`} className="container-x mt-24 text-center md:mt-28">
      <p className="font-serif text-[88px] font-bold leading-none md:text-[120px]">
        <span style={{ color: cfg.from }}>
          {a.char}
          <span className="text-[0.35em]">{a.mark}</span>
        </span>
        <span className="mx-4 text-[0.35em] text-dim">→</span>
        <span style={{ color: z.color }}>
          {b.char}
          <span className="text-[0.35em]">{b.mark}</span>
        </span>
      </p>
      <p className="prose-poem mx-auto mt-6 max-w-xl font-serif text-lg text-moon">
        {cfg.leave}
        <br />
        {cfg.arrive}
      </p>
    </section>
  );
}

/* ───────── 場景：viewBox 1200×800，以 slice 鋪滿畫面 ───────── */

/** 傍？：日落時分的分岔口。太陽壓在地平線上，河流在眼前分成兩條，被選的那條映著夕光 */
function DuskFork() {
  const H = 500; // 地平線
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="rp-dusk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#001218" />
          <stop offset=".45" stopColor="#1c2140" />
          <stop offset=".58" stopColor="#4a2f4f" />
          <stop offset=".625" stopColor="#a8606a" />
        </linearGradient>
        <linearGradient id="rp-dusk-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1a26" />
          <stop offset="1" stopColor="#001218" />
        </linearGradient>
        <radialGradient id="rp-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd7a8" />
          <stop offset=".55" stopColor={DUSK} />
          <stop offset="1" stopColor={DUSK} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rp-river-on" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8CC4EC" stopOpacity=".5" />
          <stop offset="1" stopColor={DUSK} />
        </linearGradient>
        <clipPath id="rp-above">
          <rect width="1200" height={H} />
        </clipPath>
        <filter id="rp-soft" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect width="1200" height={H} fill="url(#rp-dusk-sky)" />
      {/* 太陽與光暈 */}
      <circle cx="760" cy={H} r="260" fill={DUSK} opacity=".16" filter="url(#rp-soft)" />
      <g clipPath="url(#rp-above)">
        <circle cx="760" cy={H + 18} r="78" fill="url(#rp-sun)" />
      </g>
      {/* 棉花雲 */}
      <g fill="#EAF0F7" filter="url(#rp-soft)" opacity=".1">
        <ellipse cx="260" cy="210" rx="150" ry="34" />
        <ellipse cx="930" cy="160" rx="190" ry="40" />
        <ellipse cx="560" cy="300" rx="120" ry="24" />
      </g>
      {/* 土地 */}
      <rect y={H} width="1200" height={800 - H} fill="url(#rp-dusk-land)" />
      <line x1="0" y1={H} x2="1200" y2={H} stroke={DUSK} strokeOpacity=".35" />
      {/* 分岔的河：沒選的那條偏冷、偏暗 */}
      <path d={`M600 820 C600 700 590 640 560 600 C520 560 430 530 330 ${H + 4}`} fill="none" stroke="#5A9FD4" strokeOpacity=".28" strokeWidth="26" strokeLinecap="round" />
      <path d={`M600 820 C600 700 610 640 650 600 C690 565 730 530 790 ${H + 4}`} fill="none" stroke={DUSK} strokeOpacity=".25" strokeWidth="46" strokeLinecap="round" filter="url(#rp-soft)" />
      <path d={`M600 820 C600 700 610 640 650 600 C690 565 730 530 790 ${H + 4}`} fill="none" stroke="url(#rp-river-on)" strokeWidth="22" strokeLinecap="round" />
      {/* 河上其他水滴 */}
      <g fill="#EAF0F7">
        <circle cx="548" cy="590" r="4" opacity=".5" />
        <circle cx="430" cy="538" r="3" opacity=".4" />
        <circle cx="688" cy="568" r="4" opacity=".8" />
        <circle cx="603" cy="700" r="5" opacity=".7" />
      </g>
    </svg>
  );
}

/** 佮～：出海口。河面在眼前展開成海，左邊燈塔的光掃過海面，隨時能回來 */
function Estuary() {
  const H = 470;
  const waves = [
    { y: 520, o: 0.5 },
    { y: 580, o: 0.38 },
    { y: 650, o: 0.26 },
    { y: 730, o: 0.16 },
  ];
  const wave = (y: number, len: number, amp: number) => {
    let d = `M-40 ${y} q${len / 2} ${-amp} ${len} 0`;
    for (let x = -40 + len; x < 1240; x += len) d += ` t${len} 0`;
    return d;
  };
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="rp-sea-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#001218" />
          <stop offset=".7" stopColor="#06273a" />
          <stop offset="1" stopColor="#14496a" />
        </linearGradient>
        <linearGradient id="rp-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e4566" />
          <stop offset="1" stopColor="#001218" />
        </linearGradient>
        <linearGradient id="rp-mouth" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8CC4EC" stopOpacity=".05" />
          <stop offset="1" stopColor="#8CC4EC" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="rp-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#EAF0F7" stopOpacity=".35" />
          <stop offset="1" stopColor="#EAF0F7" stopOpacity="0" />
        </linearGradient>
        <filter id="rp-soft2" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <rect width="1200" height={H} fill="url(#rp-sea-sky)" />
      {/* 星 */}
      <g fill="#EAF0F7">
        {[
          [120, 90, 1.6], [260, 170, 1.1], [420, 70, 1.4], [540, 210, 1], [700, 110, 1.8], [860, 60, 1.2], [980, 200, 1.4], [1100, 120, 1],
          [330, 300, 1], [800, 300, 1.2], [1050, 330, 0.9], [180, 360, 1.1],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity=".7" />
        ))}
      </g>
      {/* 月 */}
      <circle cx="930" cy="150" r="34" fill="#EAF0F7" opacity=".9" />
      <circle cx="930" cy="150" r="90" fill="#8CC4EC" opacity=".12" filter="url(#rp-soft2)" />
      {/* 海 */}
      <rect y={H} width="1200" height={800 - H} fill="url(#rp-sea)" />
      <line x1="0" y1={H} x2="1200" y2={H} stroke="#8CC4EC" strokeOpacity=".5" />
      {/* 月光倒影 */}
      <path d={`M930 ${H + 6} L900 800 L960 800 Z`} fill="#EAF0F7" opacity=".08" filter="url(#rp-soft2)" />
      {/* 河口：河面在眼前展開 */}
      <path d={`M540 820 L660 820 L860 ${H + 2} L340 ${H + 2} Z`} fill="url(#rp-mouth)" />
      {/* 浪：～ */}
      <g fill="none" stroke="#8CC4EC" strokeLinecap="round">
        {waves.map((w, i) => (
          <path key={w.y} d={wave(w.y, 46 + i * 14, 6 + i * 2)} strokeOpacity={w.o} strokeWidth={1.4 + i * 0.4} />
        ))}
      </g>
      {/* 岸與燈塔：累了可以回來的港灣 */}
      <path d={`M0 ${H - 6} C80 ${H - 14} 170 ${H - 10} 250 ${H + 12} L250 800 L0 800 Z`} fill="#021821" />
      <path d={`M176 ${H - 92} L556 ${H - 150} L556 ${H - 40} Z`} fill="url(#rp-beam)" />
      <g>
        <path d={`M150 ${H - 2} L160 ${H - 84} L186 ${H - 84} L196 ${H - 2} Z`} fill="#0b2a38" stroke="#8CC4EC" strokeOpacity=".5" />
        <rect x="156" y={H - 104} width="34" height="20" rx="3" fill="#EAF0F7" />
        <circle cx="173" cy={H - 94} r="26" fill="#EAF0F7" opacity=".25" filter="url(#rp-soft2)" />
        <path d={`M152 ${H - 104} L173 ${H - 122} L194 ${H - 104} Z`} fill="#0b2a38" />
      </g>
    </svg>
  );
}

/** 佗？：夜裡的曠野。地面是一張看不到邊的地圖，散著別人貼下的點點；路走到一半就散了，遠處只有一扇小小的亮窗 */
function Wander() {
  const H = 470;
  const VX = 600;
  const lats = [490, 520, 565, 630, 720];
  const meridians = [-900, -560, -300, -110, 110, 300, 560, 900];
  const dots = [
    [420, 540, "#e05a4f"], [700, 528, "#e6d15a"], [300, 610, "#5a9fd4"], [880, 600, "#6fb36f"], [520, 690, "#9b7cc9"],
    [180, 720, "#e8a33d"], [1010, 700, "#e05a4f"], [760, 650, "#5a9fd4"], [640, 560, "#c7cdd6"], [360, 560, "#6fb36f"],
  ] as const;
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="rp-wander-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#001218" />
          <stop offset=".75" stopColor="#13232f" />
          <stop offset="1" stopColor="#24384a" />
        </linearGradient>
        <linearGradient id="rp-wander-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14242f" />
          <stop offset="1" stopColor="#001218" />
        </linearGradient>
        <filter id="rp-soft3" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <rect width="1200" height={H} fill="url(#rp-wander-sky)" />
      <g fill="#EAF0F7" opacity=".45">
        {[[140, 120], [330, 60], [470, 200], [860, 90], [1020, 170], [700, 250], [240, 300], [1100, 320]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" />
        ))}
      </g>
      {/* 地平線上的霧 */}
      <ellipse cx="600" cy={H} rx="760" ry="60" fill={NIGHT_GREY} opacity=".12" filter="url(#rp-soft3)" />
      {/* 遠處一扇亮著的窗：還不知道那就是家 */}
      <circle cx="860" cy={H - 10} r="30" fill={LAMP} opacity=".18" filter="url(#rp-soft3)" />
      <rect x="852" y={H - 18} width="16" height="12" rx="1.5" fill={LAMP} opacity=".85" />
      {/* 地面：一張地圖 */}
      <rect y={H} width="1200" height={800 - H} fill="url(#rp-wander-land)" />
      <line x1="0" y1={H} x2="1200" y2={H} stroke={NIGHT_GREY} strokeOpacity=".3" />
      <g fill="none" stroke={NIGHT_GREY} strokeWidth="1" strokeDasharray="6 8">
        {lats.map((y, i) => (
          <path key={y} d={`M-40 ${y + 8} Q600 ${y - 10} 1240 ${y + 8}`} strokeOpacity={0.12 + i * 0.04} />
        ))}
        {meridians.map((dx) => (
          <path key={dx} d={`M${VX + dx * 0.08} ${H} L${VX + dx * 1.6} 820`} strokeOpacity=".14" />
        ))}
      </g>
      {/* 點點貼紙：每個人來到這裡的起點 */}
      {dots.map(([x, y, c]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={4 + (y - H) / 40} ry={(4 + (y - H) / 40) * 0.5} fill={c} opacity=".65" />
      ))}
      {/* 走到一半就散掉的路 */}
      <path d={`M600 820 C640 740 540 690 580 630 C610 590 680 580 650 545`} fill="none" stroke="#EAF0F7" strokeOpacity=".35" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
    </svg>
  );
}

/** 佇。：家裡的客廳。天花板垂下的燈泡把光折成暖色，沙發上有小被被和大玩偶，電視的光映在地上 */
function LivingRoom() {
  const FLOOR = 560;
  const bulbs = [
    { x: 250, l: 150 }, { x: 410, l: 90 }, { x: 600, l: 60 }, { x: 790, l: 110 }, { x: 960, l: 170 },
  ];
  const shards = [
    [300, 220, "#F2A86F"], [450, 150, "#e05a4f"], [560, 120, LAMP], [690, 140, "#6fb36f"], [840, 190, "#F2A86F"], [1000, 260, LAMP], [200, 280, "#e6d15a"],
  ] as const;
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="rp-room-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1512" />
          <stop offset="1" stopColor="#2a2018" />
        </linearGradient>
        <linearGradient id="rp-room-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24190f" />
          <stop offset="1" stopColor="#001218" />
        </linearGradient>
        <radialGradient id="rp-room-warm" cx=".5" cy=".3" r=".6">
          <stop offset="0" stopColor={LAMP} stopOpacity=".22" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rp-tv-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8CC4EC" stopOpacity=".22" />
          <stop offset="1" stopColor="#8CC4EC" stopOpacity="0" />
        </linearGradient>
        <filter id="rp-soft4" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <rect width="1200" height={FLOOR} fill="url(#rp-room-wall)" />
      <rect width="1200" height="800" fill="url(#rp-room-warm)" />
      <rect y={FLOOR} width="1200" height={800 - FLOOR} fill="url(#rp-room-floor)" />
      <line x1="0" y1={FLOOR} x2="1200" y2={FLOOR} stroke={LAMP} strokeOpacity=".2" />
      {/* 暖陽：垂掛的燈泡與玻璃紙 */}
      {shards.map(([x, y, c], i) => (
        <path key={i} d={`M${x} ${y} l${18 + (i % 3) * 6} ${-6 + (i % 2) * 14} l${-8} ${20 + (i % 3) * 4} Z`} fill={c} opacity=".28" />
      ))}
      {bulbs.map((b) => (
        <g key={b.x}>
          <line x1={b.x} y1="0" x2={b.x} y2={b.l} stroke="#3a3024" strokeWidth="2" />
          <circle cx={b.x} cy={b.l + 12} r="60" fill={LAMP} opacity=".22" filter="url(#rp-soft4)" />
          <rect x={b.x - 5} y={b.l} width="10" height="7" rx="1.5" fill="#6b5a45" />
          <circle cx={b.x} cy={b.l + 14} r="9" fill="#ffe7b3" />
        </g>
      ))}
      {/* 地毯 */}
      <ellipse cx="600" cy="690" rx="360" ry="46" fill="#3a2a1c" opacity=".6" />
      {/* 沙發：小被被與大玩偶 */}
      <g>
        <rect x="60" y="470" width="420" height="120" rx="34" fill="#4a3528" />
        <rect x="40" y="540" width="70" height="130" rx="26" fill="#563d2e" />
        <rect x="430" y="540" width="70" height="130" rx="26" fill="#563d2e" />
        <rect x="90" y="575" width="360" height="90" rx="22" fill="#5e4333" />
        {/* 小被被從扶手垂下 */}
        <path d="M410 520 C450 515 492 530 500 560 L506 660 C480 672 452 668 430 660 L420 590 C415 560 405 540 410 520 Z" fill="#c9a36b" opacity=".9" />
        <path d="M430 560 L500 560 M432 600 L502 600 M434 640 L504 640" stroke="#a8824d" strokeWidth="3" />
        {/* 大玩偶 */}
        <circle cx="200" cy="510" r="22" fill="#d8c7a8" />
        <circle cx="262" cy="510" r="22" fill="#d8c7a8" />
        <circle cx="231" cy="545" r="52" fill="#e3d4b7" />
        <ellipse cx="231" cy="620" rx="62" ry="48" fill="#e3d4b7" />
        <circle cx="213" cy="540" r="4.5" fill="#2a2018" />
        <circle cx="249" cy="540" r="4.5" fill="#2a2018" />
        <ellipse cx="231" cy="558" rx="13" ry="9" fill="#c9b694" />
      </g>
      {/* 電視與它的光 */}
      <path d="M850 600 L1080 600 L1180 800 L760 800 Z" fill="url(#rp-tv-spill)" />
      <rect x="820" y="600" width="290" height="60" rx="6" fill="#2e2219" />
      <rect x="850" y="455" width="230" height="140" rx="8" fill="#0e1418" stroke="#3a3024" strokeWidth="5" />
      <rect x="862" y="467" width="206" height="116" rx="3" fill="#8CC4EC" opacity=".35" />
      <rect x="862" y="467" width="206" height="116" rx="3" fill="#8CC4EC" opacity=".25" filter="url(#rp-soft4)" />
      <g stroke="#EAF0F7" strokeOpacity=".2">
        {[490, 515, 540, 565].map((y) => (
          <line key={y} x1="872" y1={y} x2="1058" y2={y} />
        ))}
      </g>
    </svg>
  );
}
