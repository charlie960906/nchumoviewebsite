"use client";

import { useRef } from "react";
import { Cover, Vinyl, type RecordInfo } from "./Record";

/**
 * 唱片櫃：唱片套一張張側立排成一列（像在唱片行翻唱片），
 * 正中央那張斜出來、露出專輯封面，背後的黑膠探出一點。左右兩端淡出，表示還有更多。
 * 唱片櫃是循環的：最後一張的下一張是第一張，所以左右兩側永遠都有唱片。
 *
 * 唱片盒大小由 CSS 變數 --s 決定（同時受螢幕寬與高限制，避免壓到下方文字），厚度 --t = 0.085 張寬；
 * 所有位移都以 --s 的倍數計算，螢幕寬窄都成比例。
 * pulling：被「取出」的那張黑膠往右滑出、唱片套往上抬，接著由父層放大成播放器。
 */
export default function Crate({
  records,
  focus,
  pulling,
  reduced,
  onFocus,
  onPull,
  sleeveRef,
}: {
  records: RecordInfo[];
  focus: number;
  pulling: boolean;
  reduced: boolean;
  onFocus: (i: number) => void;
  onPull: () => void;
  /** 正中央那張唱片套的封面元素：父層用它的位置做「放大填滿畫面」的動畫起點 */
  sleeveRef: React.RefObject<HTMLSpanElement | null>;
}) {
  const n = records.length;
  const drag = useRef<{ x: number; start: number; moved: boolean; id: number } | null>(null);
  const wheel = useRef({ acc: 0, t: 0 });
  const VISIBLE = 7;
  // 記住每張上一次的相對位置：從一側繞到另一側的唱片套不做動畫，避免從畫面中間飛過
  const prevD = useRef<Map<string, number>>(new Map());

  // 拖曳：每拖過約 0.22 張唱片套寬就換一張；放開時若幾乎沒動就當作點擊
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pulling) return;
    drag.current = { x: e.clientX, start: focus, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 8) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(d.id);
    }
    const s = sizeOf(e.currentTarget);
    const next = wrap(d.start - Math.round(dx / (s * 0.22)), n);
    if (next !== focus) onFocus(next);
  };
  const onPointerUp = () => {
    setTimeout(() => (drag.current = null), 0);
  };

  // 觸控板左右滑／滑鼠滾輪（按住 Shift）也能翻
  const onWheel = (e: React.WheelEvent) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!d || pulling) return;
    const w = wheel.current;
    const now = performance.now();
    if (now - w.t > 300) w.acc = 0;
    w.t = now;
    w.acc += d;
    if (Math.abs(w.acc) > 60) {
      onFocus(wrap(focus + Math.sign(w.acc), n));
      w.acc = 0;
    }
  };

  return (
    <div
      className="absolute inset-0 touch-pan-y select-none overflow-hidden [--s:clamp(140px,min(30vw,calc(62vh-250px)),260px)] [--t:calc(var(--s)*0.085)] [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      <div className="absolute left-1/2 top-[40%] h-0 w-0 [perspective:1100px] [transform-style:preserve-3d]">
        {records.map((r, i) => {
          const d = wrapDelta(i - focus, n);
          const a = Math.abs(d);
          const last = prevD.current.get(r.id);
          const jumped = last !== undefined && Math.abs(last - d) > 1;
          prevD.current.set(r.id, d);
          if (a > VISIBLE + 1) return null;
          const isFocus = d === 0;
          const sign = Math.sign(d);
          // 側立的唱片盒：第一張離中央 0.64 張寬，之後每張間隔 0.15 張寬（留出盒子厚度）
          const x = isFocus ? 0 : sign * (0.64 + (a - 1) * 0.15);
          const transform = isFocus
            ? `translate3d(-50%, calc(-50% - var(--s) * ${pulling ? 0.1 : 0}), calc(var(--s) * 0.12)) rotateY(-16deg) rotateX(3deg)`
            : `translate3d(calc(-50% + var(--s) * ${x}), -50%, calc(var(--s) * -0.32)) rotateY(${sign * -72}deg)`;
          return (
            <div
              key={r.id}
              data-sleeve
              className="absolute left-0 top-0 h-[var(--s)] w-[var(--s)] [transform-style:preserve-3d]"
              style={{
                transform,
                zIndex: 100 - a,
                opacity: a > VISIBLE ? 0 : 1,
                transition: reduced || jumped ? "none" : "transform 650ms var(--ease-ripple), opacity 400ms ease",
              }}
              onClick={() => {
                if (drag.current?.moved || pulling) return;
                if (isFocus) onPull();
                else onFocus(i);
              }}
            >
              {/* 黑膠：收在唱片盒裡（盒子厚度的正中間），聚焦時從右側開口探出一點，取出時滑出一半 */}
              <span
                className="absolute inset-[4%] block"
                style={{
                  transform: `translate3d(${isFocus ? (pulling ? 54 : 18) : 0}%, 0, 0)`,
                  transition: reduced ? "none" : "transform 600ms var(--ease-ripple)",
                }}
              >
                <Vinyl s={r} spinning={isFocus && pulling} className="h-full w-full" />
              </span>

              {/* ───── 唱片盒：正面封面＋背面＋四個側邊（厚度 --t） ───── */}
              {/* 正面：專輯封面 */}
              <span
                ref={isFocus ? sleeveRef : undefined}
                className="absolute inset-0 block cursor-pointer overflow-hidden rounded-[2px] bg-night-3 [backface-visibility:hidden]"
                style={{
                  transform: "translateZ(calc(var(--t) / 2))",
                  boxShadow: isFocus ? `0 30px 70px -20px ${r.accentColor}99, 0 10px 30px -10px #000` : "none",
                }}
              >
                <Cover s={r} />
                {/* 側立時的陰影：越靠外越暗 */}
                <span
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background: isFocus
                      ? "linear-gradient(105deg, rgba(255,255,255,.12), transparent 40%)"
                      : `linear-gradient(${sign < 0 ? 90 : 270}deg, rgba(0,18,24,.15), rgba(0,18,24,${0.5 + Math.min(a, 6) * 0.05}))`,
                    transition: reduced ? "none" : "background 500ms ease",
                  }}
                />
                {/* 盒緣的高光，讓封面看起來是盒子的一面 */}
                <span aria-hidden className="absolute inset-0 rounded-[2px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.14),inset_0_-10px_24px_-14px_rgba(0,0,0,.8)]" />
              </span>
              {/* 背面 */}
              <span
                aria-hidden
                className="absolute inset-0 block rounded-[2px] [backface-visibility:hidden]"
                style={{ transform: "translateZ(calc(var(--t) / -2)) rotateY(180deg)", background: `linear-gradient(160deg, ${r.accentColor}55, #06141b 60%)` }}
              />
              {/* 左右書背：側立時看到的就是這一面，直排印歌名・人名 */}
              {([-1, 1] as const).map((side) => (
                <span
                  key={side}
                  aria-hidden
                  className="absolute top-0 flex h-full w-[var(--t)] items-start justify-center overflow-hidden pt-[8%] [backface-visibility:hidden]"
                  style={{
                    left: side < 0 ? "calc(var(--t) / -2)" : "calc(100% - var(--t) / 2)",
                    transform: `rotateY(${side * 90}deg)`,
                    background: `linear-gradient(90deg, #04111a, ${r.accentColor}66 45%, #071b24)`,
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)",
                  }}
                >
                  <span className="truncate whitespace-nowrap text-[calc(var(--t)*0.5)] font-bold leading-none text-moon/90 [writing-mode:vertical-rl]">
                    {r.songTitle}
                    <span className="mx-[0.4em] text-moon/40">・</span>
                    <span className="font-normal text-moon/70">{r.name}</span>
                  </span>
                </span>
              ))}
              {/* 上下盒緣 */}
              {([-1, 1] as const).map((side) => (
                <span
                  key={`tb${side}`}
                  aria-hidden
                  className="absolute left-0 block h-[var(--t)] w-full [backface-visibility:hidden]"
                  style={{
                    top: side < 0 ? "calc(var(--t) / -2)" : "calc(100% - var(--t) / 2)",
                    transform: `rotateX(${side * -90}deg)`,
                    background: `linear-gradient(180deg, #0b2530, ${r.accentColor}40, #04111a)`,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 循環索引 */
export const wrap = (i: number, n: number) => ((i % n) + n) % n;
/** 相對於中央的位置，取 -n/2..n/2 之間（循環最短距離） */
const wrapDelta = (d: number, n: number) => {
  const w = wrap(d, n);
  return w > n / 2 ? w - n : w;
};

/** 唱片套實際寬度（--s 是 clamp()，讀 CSS 變數拿不到像素，直接量元素） */
function sizeOf(el: HTMLElement) {
  const v = el.querySelector<HTMLElement>("[data-sleeve]")?.offsetWidth;
  return v && v > 0 ? v : 220;
}
