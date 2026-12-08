"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Pin } from "lucide-react";
import { type Article, articleDateLong, articlePath, articleReadMin, articlesPinnedFirst } from "@/lib/articles";

/** 按住多久算長按（ms） */
const HOLD_MS = 420;
/** 手指／滑鼠移動超過這個距離就當成捲動，不觸發長按（px） */
const MOVE_TOLERANCE = 10;

/**
 * 按住期間整頁暫停選字與系統長按選單：
 * 預覽在 420ms 就浮出來，手指還按著，Android／iPadOS 的長按（約 500ms）會落在預覽上，
 * 跳出選字或「返回／重新載入…」的頁面選單，所以要對整頁擋，不能只擋格子。
 */
const blockEvent = (e: Event) => e.preventDefault();
let releaseMenuTimer: number | undefined;
function lockPress() {
  window.clearTimeout(releaseMenuTimer);
  const s = document.documentElement.style;
  s.setProperty("-webkit-user-select", "none");
  s.setProperty("user-select", "none");
  s.setProperty("-webkit-touch-callout", "none");
  document.addEventListener("selectstart", blockEvent);
  window.addEventListener("contextmenu", blockEvent, { capture: true });
  window.getSelection()?.removeAllRanges();
}
function unlockPress() {
  const s = document.documentElement.style;
  s.removeProperty("-webkit-user-select");
  s.removeProperty("user-select");
  s.removeProperty("-webkit-touch-callout");
  document.removeEventListener("selectstart", blockEvent);
  // 放開後瀏覽器偶爾才補送 contextmenu，晚一點再解除
  window.clearTimeout(releaseMenuTimer);
  releaseMenuTimer = window.setTimeout(() => window.removeEventListener("contextmenu", blockEvent, { capture: true }), 400);
}

/**
 * /articles：參考 Instagram 個人頁的三欄格狀（桌機、手機都是三欄，格子緊貼）。
 * 策展論述三篇釘選在最上面（右上角圖釘）；點一下進文章；長按放大預覽（桌機左圖右文、手機上圖下文），放開就收起，跟 IG 一樣。
 */
export default function ArticleGrid() {
  const [peek, setPeek] = useState<Article | null>(null);
  const timer = useRef<number | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  /** 剛結束長按：吃掉放開後緊接著的 click，避免直接跳進文章 */
  const suppressClick = useRef(false);

  const cancel = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
  }, []);

  const close = useCallback(() => {
    cancel();
    unlockPress();
    setPeek((cur) => {
      if (cur) suppressClick.current = true;
      return null;
    });
  }, [cancel]);

  // 預覽開著時：放開（不論在哪裡放開）或按 Esc 就收起
  useEffect(() => {
    if (!peek) return;
    const onUp = () => close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [peek, close]);

  // 預覽開著時鎖住頁面捲動
  useEffect(() => {
    if (!peek) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [peek]);

  useEffect(
    () => () => {
      cancel();
      unlockPress();
    },
    [cancel],
  );

  /** 還沒變成預覽就放開／移開：停止計時並恢復選字（預覽開著時由 close 處理） */
  const release = () => {
    cancel();
    if (!peek) unlockPress();
  };

  const handlers = (a: Article) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      suppressClick.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      lockPress();
      timer.current = window.setTimeout(() => {
        timer.current = null;
        window.getSelection()?.removeAllRanges();
        setPeek(a);
        navigator.vibrate?.(10);
      }, HOLD_MS);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const s = start.current;
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > MOVE_TOLERANCE) release();
    },
    onPointerUp: release,
    // 手機開始捲動時瀏覽器會送 pointercancel
    onPointerCancel: release,
    onPointerLeave: () => {
      if (!peek) release();
    },
    onClick: (e: React.MouseEvent) => {
      if (suppressClick.current) {
        e.preventDefault();
        suppressClick.current = false;
      }
    },
    // 手機長按不要跳出系統的連結／圖片選單
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <>
      <ul className="grid grid-cols-3 gap-[3px] md:gap-1">
        {articlesPinnedFirst.map((a) => (
          <li key={a.slug}>
            <Link
              href={articlePath(a)}
              aria-label={`${a.pinned ? "置頂：" : ""}${a.title}（${a.category}，${articleDateLong(a)}）`}
              draggable={false}
              className="group relative block aspect-[3/4] select-none overflow-hidden bg-night-3 [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
              {...handlers(a)}
            >
              {a.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.cover.src}
                  alt=""
                  width={a.cover.w}
                  height={a.cover.h}
                  loading="lazy"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <span className="grid h-full place-items-center p-3 text-center font-serif text-sm text-mist">{a.title}</span>
              )}
              {/* 置頂標記（右上角，跟 IG 一樣） */}
              {a.pinned && (
                <Pin
                  aria-hidden
                  size={18}
                  className="pointer-events-none absolute right-2 top-2 rotate-45 fill-white text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] md:right-3 md:top-3"
                />
              )}
              {/* 桌機滑過時淡淡顯示分類與標題 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 hidden flex-col justify-end bg-gradient-to-t from-black/75 via-black/10 to-transparent p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 md:flex"
              >
                <span className="text-xs font-bold text-glow">#{a.category}</span>
                <span className="mt-1 line-clamp-2 font-serif text-base font-bold leading-snug text-moon">{a.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {peek && <Peek a={peek} />}
    </>
  );
}

/** 長按預覽：桌機左圖右文（標題 → 簡介 → #分類 → 日期、閱讀時間），手機上圖下文（圖 → #分類 → 標題 → 簡介 → 日期、閱讀時間） */
function Peek({ a }: { a: Article }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${a.title} 預覽`}
      className="fixed inset-0 z-[60] grid select-none place-items-center bg-black/70 [-webkit-touch-callout:none] p-4 backdrop-blur-md [animation:peek-fade_.18s_ease-out]"
    >
      <div className="grid max-h-[calc(100svh-2rem)] w-full max-w-[400px] overflow-hidden rounded-2xl border border-white/10 bg-night-2 shadow-2xl [animation:peek-pop_.22s_cubic-bezier(.2,.9,.3,1.2)] md:max-w-4xl md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {a.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.cover.src}
            alt=""
            width={a.cover.w}
            height={a.cover.h}
            className="max-h-[50svh] w-full object-cover md:h-full md:max-h-[80svh]"
          />
        )}
        <div className="flex min-w-0 flex-col overflow-y-auto p-5 md:justify-center md:p-9">
          <span className="self-start rounded-md bg-white/[0.07] px-2.5 py-1 text-xs font-bold text-moon md:order-3 md:mt-6">
            #{a.category}
          </span>
          <p className="mt-3 font-serif text-xl font-black leading-snug md:order-1 md:mt-0 md:text-3xl">{a.title}</p>
          <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-mist/85 md:order-2 md:mt-5 md:line-clamp-6 md:text-base">
            {a.excerpt}
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-dim md:order-4 md:text-sm">
            <span>{articleDateLong(a)}</span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen aria-hidden size={14} className="text-glow" />
              {articleReadMin(a)} 分鐘閱讀
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
