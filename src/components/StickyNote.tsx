"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 便利貼注釋（策展理念頁首）：
 * - 有滑鼠的裝置：移入放大、移開縮回（CSS :hover）。
 * - 點一下放大、再點一下縮小；點便利貼以外、按 Esc 也會縮回。
 * 放大狀態用 data-open 控制，不綁 :focus，避免點完卡在放大狀態。
 */
export default function StickyNote({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  /** 滑鼠停在上面時（hover 已放大）點一下＝收起；移開後重置 */
  const [dismissed, setDismissed] = useState(false);
  const pointer = useRef<string>("mouse");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <aside
      ref={ref}
      aria-label={label}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      data-open={open}
      data-dismissed={dismissed}
      className="margin-note"
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={() => {
        // 滑鼠：hover 時已是放大狀態，點一下就收起
        if (pointer.current === "mouse") {
          const enlarged = open || !dismissed;
          setOpen(false);
          setDismissed(enlarged);
          if (!enlarged) setOpen(true);
          return;
        }
        setOpen((v) => !v);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          setOpen(false);
          setDismissed(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
    >
      {children}
    </aside>
  );
}
