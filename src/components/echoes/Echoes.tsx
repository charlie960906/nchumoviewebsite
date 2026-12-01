"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Disc3 } from "lucide-react";
import type { Staff } from "@/lib/staff";
import { spotifyTrackId } from "@/lib/echo-submissions";
import { track } from "@/lib/track";
import { EchoAudio } from "./audio";
import { spotifyTrackUrl, useSpotifyEmbed } from "./spotify";
import Crate, { wrap } from "./Crate";
import Player, { type PlayerAudio } from "./Player";
import { Cover, Vinyl } from "./Record";

/**
 * 波紋的音像：唱片櫃 → 取出 → 放大成全畫面播放器。
 * - 唱片櫃：唱片套側立排成一列，← → 切換、「取出」或點中央那張抽出。
 * - 取出：黑膠從唱片套滑出，接著唱片套放大填滿畫面，成為播放器（Player）。
 * - grid：在下方列出全部黑膠的小卡片（封面＋探出的黑膠＋歌名＋人名），點擊同樣放大成播放器。
 * - 網址 ?r={id}：打開頁面就直接開啟那張黑膠的播放器（分享連結、/team 的連結都用這個）；
 *   開關播放器時同步更新網址列，方便直接複製。
 *
 * staff 由頁面（Server Component）傳入：黑膠資料會合併團隊名單、補上 Spotify 封面，只能在伺服器端組好。
 */
export default function Echoes({ staff, grid = false }: { staff: Staff[]; grid?: boolean }) {
  const n = staff.length;
  const [focus, setFocus] = useState(0);
  const [pulling, setPulling] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);
  const [reduced, setReduced] = useState(false);
  const [synthPlaying, setSynthPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const audio = useRef<EchoAudio | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sleeveRef = useRef<HTMLSpanElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setMounted(true);
    // ?r={id}：直接開啟那張黑膠（沒有使用者手勢，不自動播放合成音；Spotify 若被瀏覽器擋下，按播放即可）
    const id = new URLSearchParams(location.search).get("r");
    const i = id ? staff.findIndex((s) => s.id === id) : -1;
    if (i >= 0) {
      setFocus(i);
      setOpen(i);
      returnFocus.current = stageRef.current;
    }
    audio.current = new EchoAudio();
    return () => {
      audio.current?.dispose();
      if (timer.current) clearTimeout(timer.current);
    };
    // staff 只在首次載入時讀網址
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sel = open !== null ? staff[open] : null;
  const spId = sel ? spotifyTrackId(sel) : null;
  // 播放器開著才建立 Spotify 嵌入播放器；關閉時 trackId 變 null，播放器隨之銷毀
  const sp = useSpotifyEmbed(spId, true);

  const go = useCallback((i: number) => !pulling && open === null && setFocus(wrap(i, n)), [n, pulling, open]);

  /** 打開播放器：必須由使用者手勢觸發，才能合法啟動音訊 */
  const openPlayer = useCallback(
    (i: number, rect: DOMRect | null, back: HTMLElement | null) => {
      track("interactive_play", { game: "echoes", action: "open", item: staff[i].id });
      returnFocus.current = back;
      setFrom(rect);
      setOpen(i);
      setUrlRecord(staff[i].id);
      if (!spotifyTrackId(staff[i])) void audio.current?.play(staff[i]).then((ok) => setSynthPlaying(!!ok));
    },
    [staff],
  );

  /** 取出：黑膠先從唱片套滑出（0.65 秒），再放大成播放器 */
  const pull = useCallback(() => {
    if (pulling || open !== null) return;
    if (reduced) {
      openPlayer(focus, sleeveRef.current?.getBoundingClientRect() ?? null, stageRef.current);
      return;
    }
    setPulling(true);
    timer.current = setTimeout(() => {
      openPlayer(focus, sleeveRef.current?.getBoundingClientRect() ?? null, stageRef.current);
      setPulling(false);
    }, 650);
  }, [focus, open, openPlayer, pulling, reduced]);

  const close = useCallback(() => {
    audio.current?.stop();
    setSynthPlaying(false);
    setOpen(null);
    setUrlRecord(null);
    returnFocus.current?.focus({ preventScroll: true });
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (open !== null) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(focus - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(focus + 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pull();
    }
  };

  const share = async () => {
    if (!sel) return;
    track("interactive_play", { game: "echoes", action: "share", item: sel.id });
    const url = recordUrl(location.origin, sel.id);
    const data = { title: `${sel.storyTitle}｜波紋的音像`, text: `我在「波紋的音像」抽到了${sel.name}的黑膠〈${sel.songTitle}〉`, url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {}
  };

  const playerAudio: PlayerAudio = spId
    ? {
        spotify: true,
        ready: sp.ready,
        failed: sp.failed,
        playing: !sp.paused,
        buffering: sp.buffering,
        position: sp.position,
        duration: sp.duration,
        toggle: sp.toggle,
        seek: sp.seek,
        restart: () => {
          sp.seek(0);
          if (sp.paused) sp.toggle();
        },
        hostRef: sp.hostRef,
      }
    : {
        spotify: false,
        ready: true,
        failed: false,
        playing: synthPlaying,
        buffering: false,
        position: 0,
        duration: 0,
        toggle: async () => setSynthPlaying(!!(await audio.current?.toggle())),
        seek: () => {},
        restart: () => sel && void audio.current?.play(sel).then((ok) => setSynthPlaying(!!ok)),
        hostRef: sp.hostRef,
      };

  const cur = staff[focus];
  const isSample = staff.some((s) => s.sample);

  return (
    <div>
      {/* ───────── 唱片櫃 ───────── */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-roledescription="唱片櫃"
        aria-label={`共 ${n} 張黑膠。使用左右方向鍵翻找，Enter 取出。`}
        onKeyDown={onKey}
        className="card relative h-[62vh] min-h-[420px] max-h-[620px] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-glow"
        style={{
          background: `radial-gradient(60% 70% at 50% 40%, ${cur.accentColor}1f, transparent 70%), linear-gradient(180deg, #031C24, #001218)`,
          transition: "background 600ms ease",
        }}
      >
        <Crate records={staff} focus={focus} pulling={pulling} reduced={reduced} onFocus={go} onPull={pull} sleeveRef={sleeveRef} />

        <p className="tag pointer-events-none absolute left-4 top-4 !border-white/15 !bg-night/60 backdrop-blur">
          <span className="font-mono">
            {String(focus + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
        </p>

        {/* 目前這張的資訊＋ ◁ 取出 ▷ */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/80 to-transparent px-4 pb-4 pt-12 text-center">
          <p aria-live="polite" aria-atomic="true" className="truncate">
            <span className="font-serif text-xl font-bold" style={{ color: cur.accentColor }}>
              {cur.name}
            </span>
            <span className="mx-2 text-dim">·</span>
            <span className="text-sm text-mist">{cur.role}</span>
            <span className="sr-only">，歌曲〈{cur.songTitle}〉，{cur.songArtist}。按 Enter 取出這張黑膠。</span>
          </p>
          <p aria-hidden className="truncate text-sm text-dim">
            ♪ {cur.songTitle} — {cur.songArtist}
          </p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <button type="button" onClick={() => go(focus - 1)} disabled={pulling} aria-label="上一張" className="btn btn-ghost !h-11 !w-11 !p-0">
              <ChevronLeft aria-hidden />
            </button>
            <button type="button" onClick={pull} disabled={pulling} className="btn btn-primary min-w-[8.5rem]">
              <Disc3 aria-hidden size={17} className={pulling ? "animate-spin" : ""} />
              取出
            </button>
            <button type="button" onClick={() => go(focus + 1)} disabled={pulling} aria-label="下一張" className="btn btn-ghost !h-11 !w-11 !p-0">
              <ChevronRight aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-dim">左右拖曳或滑動翻找唱片，點正中央那張或按「取出」。鍵盤：← → 翻找、Enter 取出、Esc 放回。</p>

      {/* ───────── 全部黑膠：小卡片，點擊放大成播放器 ───────── */}
      {grid && (
        <section aria-labelledby="all-h" className="mt-24">
          <p className="eyebrow">All Records</p>
          <h2 id="all-h" className="mt-3 font-serif text-[28px] font-black leading-tight tracking-wide md:text-[40px]">
            全部黑膠
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {staff.map((s, i) => (
              <li key={s.id}>
                <a
                  href={recordUrl("", s.id)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                    e.preventDefault();
                    setFocus(i);
                    const coverEl = e.currentTarget.querySelector<HTMLElement>("[data-cover]");
                    openPlayer(i, coverEl?.getBoundingClientRect() ?? null, e.currentTarget);
                  }}
                  className="group block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-glow"
                >
                  <span className="relative block w-[78%]">
                    <span className="absolute inset-[4%] block transition-transform duration-500 ease-[var(--ease-ripple)] [transform:translateX(22%)] group-hover:[transform:translateX(34%)]">
                      <Vinyl s={s} className="w-full" />
                    </span>
                    <span data-cover className="relative block aspect-square overflow-hidden rounded-[3px] shadow-[0_14px_30px_-12px_#000] ring-1 ring-white/10">
                      <Cover s={s} />
                    </span>
                  </span>
                  <span className="mt-3 block truncate font-bold">{s.songTitle}</span>
                  <span className="block truncate text-sm text-dim">{s.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isSample && <p className="mt-6 text-center text-xs text-dim">※ 部分黑膠為示範內容（暱稱、歌曲與故事皆為佔位），工作人員繳交後陸續替換。</p>}

      {/* 播放器掛到 body：避免外層區塊的 transform（淡入動畫）讓 fixed 定位失效 */}
      {mounted &&
        createPortal(
      <AnimatePresence>
        {sel && (
          <Player
            key={sel.id}
            s={sel}
            audio={playerAudio}
            from={from}
            reduced={reduced}
            onClose={close}
            onShare={share}
            copied={copied}
            listenUrl={sel.externalUrl ?? (spId ? spotifyTrackUrl(spId) : undefined)}
          />
        )}
      </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

/** 某張黑膠的連結：/interactive/echoes?r={id} */
export const recordUrl = (origin: string, id: string) => `${origin}/interactive/echoes?r=${encodeURIComponent(id)}`;

/** 開關播放器時同步網址列（不新增瀏覽紀錄）；只在黑膠頁本身更新，/program 等嵌入處不動 */
function setUrlRecord(id: string | null) {
  if (location.pathname.replace(/\/$/, "") !== "/interactive/echoes") return;
  const u = new URL(location.href);
  if (id) u.searchParams.set("r", id);
  else u.searchParams.delete("r");
  history.replaceState(history.state, "", u);
}
