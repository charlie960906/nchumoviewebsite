"use client";

import dynamic from "next/dynamic";
import type { Staff } from "@/lib/staff";
import { useEntered } from "@/lib/entered";

/**
 * 首頁非首屏、JS 較重的互動區塊：進站（Splash.tsx 的 site-entered）後才下載並渲染，
 * 開場期間的頻寬與主執行緒（hydration）都留給 Hero 的字型和魚。
 * 進站前與下載期間放同高度的佔位，避免頁面高度跳動；這兩塊不會出現在靜態 HTML 裡。
 */
const StatesScroll = dynamic(() => import("./StatesScroll"), {
  ssr: false,
  loading: () => <StatesPlaceholder />,
});
const Echoes = dynamic(() => import("./echoes/Echoes"), {
  ssr: false,
  loading: () => <EchoesPlaceholder />,
});

function StatesPlaceholder() {
  // 與 StatesScroll 預設外框相同：mt-20 md:mt-28 lg:mt-32 + h-[300svh]
  return <div aria-hidden className="mt-20 h-[300svh] md:mt-28 lg:mt-32" />;
}
function EchoesPlaceholder() {
  // 實測首頁唱片櫃高度：手機約 600px、平板以上約 545px
  return <div aria-hidden className="h-[600px] md:h-[545px]" />;
}

export function DeferredStatesScroll() {
  return useEntered() ? <StatesScroll /> : <StatesPlaceholder />;
}

export function DeferredEchoes({ staff }: { staff: Staff[] }) {
  return useEntered() ? <Echoes staff={staff} /> : <EchoesPlaceholder />;
}
