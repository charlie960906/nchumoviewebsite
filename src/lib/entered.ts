"use client";

import { useEffect, useState } from "react";

/**
 * 「已進站」訊號：<head> 的載入閘門（Splash.tsx）等字型與首頁的魚準備好、開場畫面淡出時，
 * 設 window.__entered = true 並發出 site-entered 事件。
 * 非首屏的資源（唱片封面、第三方腳本…）等這個訊號再載入，讓 Hero 先拿到全部頻寬。
 */
type W = Window & { __entered?: boolean };

export function isEntered() {
  return typeof window !== "undefined" && !!(window as W).__entered;
}

export function onEntered(cb: () => void): () => void {
  if (isEntered()) {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener("site-entered", h, { once: true });
  return () => window.removeEventListener("site-entered", h);
}

/** 進站前回傳 false，進站後 true（伺服器端輸出一律 false） */
export function useEntered() {
  const [entered, setEntered] = useState(false);
  useEffect(() => onEntered(() => setEntered(true)), []);
  return entered;
}
