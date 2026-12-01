"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { ExternalLink, Link2, Pause, Play, RotateCcw, X } from "lucide-react";
import type { Staff } from "@/lib/staff";
import StoryBody from "./StoryBody";
import { Cover, Vinyl } from "./Record";
import { fmtTime } from "./spotify";

export type PlayerAudio = {
  /** 綁 Spotify（嵌入播放器）或合成環境音 */
  spotify: boolean;
  ready: boolean;
  failed: boolean;
  playing: boolean;
  buffering: boolean;
  position: number; // 毫秒
  duration: number; // 毫秒；合成環境音為 0
  toggle: () => void;
  seek: (ms: number) => void;
  restart: () => void;
  /** Spotify 嵌入播放器的容器（必須保持可見，保留 Spotify 標誌） */
  hostRef: React.RefObject<HTMLDivElement | null>;
};

/* 唱臂幾何（以唱盤區寬度 w 為單位，唱盤區比例 5:4）：
 * 支點在 (0.88w, 0.08w)，臂長 0.5w；黑膠中心 (0.53w, 0.346w)、半徑 0.25w。
 * 角度 0° 是垂直靠在唱片右側（休息），25° 落在最外圈，40° 到最內圈。 */
const PIVOT = { x: 0.88, y: 0.08 };
const REST = 4;
const START = 25;
const END = 40;

/**
 * 放大填滿畫面的播放器：從唱片套（或卡片）的位置放大成全畫面。
 * 左：人名、故事；右：專輯封面＋滑出的黑膠、可拖曳的唱臂、播放鍵。
 */
export default function Player({
  s,
  audio,
  from,
  reduced,
  onClose,
  onShare,
  copied,
  listenUrl,
}: {
  s: Staff;
  audio: PlayerAudio;
  from: DOMRect | null;
  reduced: boolean;
  onClose: () => void;
  onShare: () => void;
  copied: boolean;
  listenUrl?: string;
}) {
  const deckRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dragAngle, setDragAngle] = useState<number | null>(null);
  const flip = useRef(flipFrom(from));

  // 開啟時鎖住頁面捲動、焦點移到關閉鈕；Esc 關閉
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const progress = audio.duration ? Math.min(1, audio.position / audio.duration) : 0.25;
  const armAngle = dragAngle ?? (audio.playing ? START + (END - START) * progress : REST);

  /* 唱臂拖曳：放到唱片上＝從該位置播放；抬離唱片＝暫停 */
  const angleAt = (e: React.PointerEvent) => {
    const r = deckRef.current!.getBoundingClientRect();
    const px = r.left + PIVOT.x * r.width;
    const py = r.top + PIVOT.y * r.width;
    const deg = (Math.atan2(px - e.clientX, e.clientY - py) * 180) / Math.PI;
    return Math.max(0, Math.min(END + 2, deg));
  };
  const onArmDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragAngle(angleAt(e));
  };
  const onArmMove = (e: React.PointerEvent) => dragAngle !== null && setDragAngle(angleAt(e));
  const onArmUp = () => {
    if (dragAngle === null) return;
    const a = dragAngle;
    setDragAngle(null);
    if (a >= START * 0.8) {
      const p = Math.max(0, Math.min(1, (a - START) / (END - START)));
      if (audio.duration) audio.seek(p * audio.duration);
      if (!audio.playing) audio.toggle();
    } else if (audio.playing) audio.toggle();
  };

  const loading = audio.spotify && (!audio.ready || (audio.buffering && audio.playing));

  return (
    <>
    {/* 背景：遮住面板四周露出的頁面 */}
    <m.div
      aria-hidden
      className="fixed inset-0 z-[89] bg-night/85 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.1 : 0.4 }}
      onClick={onClose}
    />
    <m.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="echo-player-name"
      className="fixed inset-0 z-[90] md:inset-5"
      initial={reduced ? { opacity: 0 } : { ...flip.current, opacity: 0.4, borderRadius: 6 }}
      animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, borderRadius: 18 }}
      exit={reduced ? { opacity: 0 } : { ...flip.current, opacity: 0, borderRadius: 6 }}
      transition={{ duration: reduced ? 0.15 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "50% 50%" }}
    >
      <div
        className="relative h-full overflow-y-auto overscroll-contain border-white/10 md:overflow-hidden md:rounded-[18px] md:border"
        style={{
          background: `radial-gradient(60% 70% at 72% 45%, ${s.accentColor}26, transparent 70%), linear-gradient(180deg, #031C24, #001218)`,
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="關閉，放回唱片櫃"
          className="fixed right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-night/70 text-moon backdrop-blur transition hover:border-glow md:absolute"
        >
          <X aria-hidden size={20} />
        </button>

        {/* 內容在放大動畫進行到一半後才淡入，避免跟著被拉伸 */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.3, duration: 0.4 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="grid min-h-full md:h-full md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
        >
          {/* ───── 右：唱盤（手機版在上） ───── */}
          <div className="flex flex-col items-center justify-center px-5 pb-6 pt-16 md:order-2 md:px-10 md:py-10">
            <div ref={deckRef} className="relative aspect-[5/4] w-full max-w-[620px]">
              {/* 黑膠：從封面右側滑出 */}
              <m.span
                className="absolute left-[2%] top-[12%] block w-1/2"
                initial={reduced ? false : { x: "0%" }}
                animate={{ x: "52%" }}
                transition={{ delay: reduced ? 0 : 0.45, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <Vinyl s={s} spinning={audio.playing && !reduced} className="w-full" />
              </m.span>
              {/* 專輯封面 */}
              <span className="absolute left-[2%] top-[12%] block aspect-square w-1/2 overflow-hidden rounded-[4px] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
                <Cover s={s} />
              </span>

              {/* 唱臂（可拖曳）：支點在右上，放到唱片上就播放、抬起就暫停；播放中會隨進度往內圈移動 */}
              <button
                type="button"
                aria-label={audio.playing ? "抬起唱臂（暫停）" : "放下唱臂（播放）"}
                onClick={(e) => e.detail === 0 && audio.toggle()}
                onPointerDown={onArmDown}
                onPointerMove={onArmMove}
                onPointerUp={onArmUp}
                onPointerCancel={() => setDragAngle(null)}
                className="absolute z-10 h-[62.5%] w-8 cursor-grab touch-none outline-none active:cursor-grabbing focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-glow"
                style={{
                  left: `${PIVOT.x * 100}%`,
                  top: `${(PIVOT.y / 0.8) * 100}%`,
                  transformOrigin: "50% 0",
                  transform: `translateX(-50%) rotate(${armAngle}deg)`,
                  transition: dragAngle !== null || reduced ? "none" : "transform 900ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <span aria-hidden className="absolute left-1/2 top-0 block h-full w-full -translate-x-1/2 rounded-sm">
                  {/* 支點 */}
                  <span className="absolute left-1/2 top-0 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-md border border-white/30 bg-gradient-to-br from-[#d8e2ee] to-[#6b7a8c] shadow-lg" />
                  {/* 臂桿 */}
                  <span className="absolute left-1/2 top-0 h-[92%] w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#9fb0c3] via-[#eef3f9] to-[#8797ab]" />
                  {/* 唱頭：往左彎向唱片 */}
                  <span className="absolute bottom-0 left-1/2 h-[10%] w-[3px] origin-top -translate-x-1/2 rotate-[28deg] rounded-full bg-[#d5dee9]" />
                  <span className="absolute bottom-[-2%] left-[calc(50%-14px)] h-3 w-4 rounded-[3px] bg-[#1d2836] ring-1 ring-white/40" />
                </span>
              </button>
              <span aria-hidden className="pointer-events-none absolute right-[1%] top-[64%] text-[11px] tracking-widest text-dim [writing-mode:vertical-rl]">
                拖曳唱臂
              </span>
            </div>

            {/* 播放鍵 */}
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={audio.toggle}
                disabled={audio.spotify && !audio.ready}
                aria-label={audio.playing ? "暫停" : "播放"}
                className="grid h-12 w-12 place-items-center rounded-full text-night transition hover:scale-105 active:scale-95 disabled:opacity-50"
                style={{ background: s.accentColor }}
              >
                {loading ? (
                  <span aria-hidden className="ripple-spinner" />
                ) : audio.playing ? (
                  <Pause aria-hidden fill="currentColor" size={20} />
                ) : (
                  <Play aria-hidden fill="currentColor" size={20} className="ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={audio.restart}
                disabled={audio.spotify && !audio.ready}
                aria-label="從頭播放"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-moon transition hover:border-glow disabled:opacity-50"
              >
                <RotateCcw aria-hidden size={18} />
              </button>
              {audio.duration > 0 && (
                <span className="ml-1 font-mono text-xs text-dim" aria-live="off">
                  {fmtTime(audio.position)} / {fmtTime(audio.duration)}
                </span>
              )}
            </div>
          </div>

          {/* ───── 左：人名與故事 ───── */}
          <div className="flex min-h-0 flex-col px-6 pb-10 md:order-1 md:overflow-y-auto md:px-12 md:py-14">
            <p className="eyebrow" style={{ color: s.accentColor }}>
              {s.role}
            </p>
            <h2 id="echo-player-name" className="mt-2 font-serif text-4xl font-black md:text-5xl">
              {s.name}
            </h2>
            <p className="mt-3 text-sm text-dim">
              ♪ {s.songTitle}・{s.songArtist}
              {s.album ? `・${s.album}` : ""}
            </p>

            {/* 一句最打動你的歌詞 */}
            {s.lyric && (
              <blockquote className="mt-8 max-w-xl border-l-2 pl-5 font-serif text-xl leading-relaxed text-moon md:text-2xl" style={{ borderColor: s.accentColor }}>
                「{s.lyric}」
              </blockquote>
            )}
            {/* 沒填故事標題時不顯示自動產生的〈歌名〉，避免與上方歌名重複 */}
            {!s.storyTitleAuto && <h3 className="mt-8 font-serif text-2xl font-bold text-moon">{s.storyTitle}</h3>}
            {s.bio && <p className="mt-2 text-sm text-dim">{s.bio}</p>}
            <StoryBody text={s.storyContent} className={`${s.storyTitleAuto && !s.bio ? "mt-6" : "mt-5"} max-w-xl text-[17px] leading-[1.9] ${s.storyPending ? "text-dim" : "text-mist/90"}`} />

            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={onShare} className="btn btn-ghost btn-sm">
                <Link2 aria-hidden size={15} />
                {copied ? "已複製連結" : "分享這張黑膠"}
              </button>
              {listenUrl && (
                <a href={listenUrl} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                  <ExternalLink aria-hidden size={14} />
                  {audio.spotify && !s.externalUrl ? "在 Spotify 開啟" : "完整歌曲"}
                </a>
              )}
            </div>

            <div className="mt-auto pt-10">
              {audio.spotify ? (
                <>
                  {/* Spotify 官方嵌入播放器（保留 Spotify 標誌）；上方唱臂與按鈕都在控制它 */}
                  <div ref={audio.hostRef} className="min-h-[80px] max-w-xl overflow-hidden rounded-xl" />
                  <p className="mt-2 max-w-xl text-xs text-dim">
                    {audio.failed
                      ? "Spotify 播放器載入失敗，請改用「在 Spotify 開啟」收聽。"
                      : "由 Spotify 提供播放。未登入 Spotify 時播放 30 秒試聽；在這個瀏覽器登入 Spotify 後可聽完整首。"}
                  </p>
                </>
              ) : (
                <p className="max-w-xl text-xs text-dim">
                  {s.sample ? "這是示範黑膠：" : ""}目前播放的是依這張黑膠即時合成的環境音，正式曲目確認後替換。
                </p>
              )}
            </div>
          </div>
        </m.div>
      </div>
    </m.div>
    </>
  );
}

/** 依起點元素的位置算出 FLIP 初始值（相對於全畫面面板的位移與縮放） */
function flipFrom(r: DOMRect | null) {
  if (!r || typeof window === "undefined") return { x: 0, y: 0, scaleX: 0.9, scaleY: 0.9 };
  const inset = window.innerWidth >= 768 ? 20 : 0;
  const w = window.innerWidth - inset * 2;
  const h = window.innerHeight - inset * 2;
  return {
    x: r.left + r.width / 2 - (inset + w / 2),
    y: r.top + r.height / 2 - (inset + h / 2),
    scaleX: r.width / w,
    scaleY: r.height / h,
  };
}
