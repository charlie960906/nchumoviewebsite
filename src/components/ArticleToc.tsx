"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export type TocItem = { id: string; title: string };

/** 頁首高度＋一點留白：點目錄跳轉、判斷目前段落都以此為準 */
const OFFSET = 88;

/** 點目錄平滑捲動期間不更新目前段落，避免標示在途中跳來跳去 */
let lockUntil = 0;

/** 捲動時找出目前讀到的小標（參考 HYJBLOG 文章頁的目錄） */
function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  useEffect(() => {
    if (items.length === 0) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (Date.now() < lockUntil) return;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      if (atBottom) return setActive(items[items.length - 1].id);
      // 判斷線：頁首下方 120px，小標越過這條線就算讀到該段
      const line = window.scrollY + OFFSET + 120;
      let cur = items[0].id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= line) cur = it.id;
        else break;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);
  return [active, setActive] as const;
}

function jump(e: React.MouseEvent<HTMLAnchorElement>, id: string, extra = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  lockUntil = Date.now() + 900;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - OFFSET - extra, behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
}

function Links({ items, active, onPick }: { items: TocItem[]; active: string; onPick: (e: React.MouseEvent<HTMLAnchorElement>, id: string) => void }) {
  return (
    <ol className="grid gap-1 text-sm">
      {items.map((it) => {
        const on = it.id === active;
        return (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              onClick={(e) => onPick(e, it.id)}
              aria-current={on ? "location" : undefined}
              className={`block rounded-full px-3 py-1.5 leading-snug transition-colors ${
                on ? "bg-glow/10 font-bold text-glow" : "text-mist/75 hover:bg-white/5 hover:text-moon"
              }`}
            >
              {it.title}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** 桌機：側欄目錄卡（sticky） */
export function ArticleTocSidebar({ items }: { items: TocItem[] }) {
  const [active, setActive] = useActiveHeading(items);
  if (items.length === 0) return null;
  return (
    <nav aria-label="文章目錄" className="card sticky top-24 max-h-[calc(100svh-8rem)] overflow-y-auto p-5">
      <p className="mb-3 px-3 text-sm font-bold tracking-[0.2em] text-dim">目錄</p>
      <Links
        items={items}
        active={active}
        onPick={(e, id) => {
          setActive(id);
          jump(e, id);
        }}
      />
    </nav>
  );
}

/** 手機／平板：文章上方可展開的目錄列（捲動時黏在頁首下方） */
export function ArticleTocMobile({ items }: { items: TocItem[] }) {
  const [active, setActive] = useActiveHeading(items);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // 點外面收起
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  if (items.length === 0) return null;
  const cur = items.find((it) => it.id === active);

  return (
    <div ref={ref} className="sticky top-[4.5rem] z-30 mt-6 lg:hidden">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-night-2/95 shadow-[0_12px_30px_-14px_rgba(0,0,0,.7)] backdrop-blur-md">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="article-toc-mobile"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-sm"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 font-bold tracking-[0.2em] text-dim">目錄</span>
            {cur && !open && <span className="truncate font-bold text-glow">· {cur.title}</span>}
          </span>
          <span className="flex shrink-0 items-center gap-2 text-xs text-dim">
            <span className="font-mono">{items.length} 項</span>
            <ChevronDown aria-hidden size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
        {open && (
          <div id="article-toc-mobile" className="max-h-[min(50svh,320px)] overflow-y-auto border-t border-white/10 p-3">
            <Links
              items={items}
              active={active}
              onPick={(e, id) => {
                setActive(id);
                setOpen(false);
                jump(e, id, 56);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
