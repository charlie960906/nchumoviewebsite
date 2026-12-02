"use client";

import type { Staff } from "@/lib/staff";
import { useEntered } from "@/lib/entered";

/** 封面與黑膠用到的欄位（前端只需要這些） */
export type RecordInfo = Pick<Staff, "id" | "name" | "songTitle" | "songArtist" | "album" | "cover" | "accentColor">;

/**
 * 專輯封面：有 cover（自訂或 Spotify）就顯示圖片；沒有時用代表色生成一張
 * （漣漪＋人名＋歌名），讓示範黑膠與還沒抓到封面的唱片也有封面。
 */
export function Cover({ s, className = "" }: { s: RecordInfo; className?: string }) {
  if (s.cover) {
    return (
      // 封面來自 Spotify CDN 或 /public/vinyl，不經 next/image（避免另設外部網域）
      // eslint-disable-next-line @next/next/no-img-element
      <img src={s.cover} alt="" loading="lazy" decoding="async" draggable={false} className={`h-full w-full select-none object-cover ${className}`} />
    );
  }
  return (
    <span
      className={`relative block h-full w-full overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 28% 22%, ${s.accentColor}, #06202a 62%, #001218)` }}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-40">
        {[10, 20, 30, 40, 52].map((r) => (
          <circle key={r} cx="70" cy="74" r={r} fill="none" stroke="#EAF0F7" strokeWidth="0.5" />
        ))}
      </svg>
      <span className="absolute inset-x-0 bottom-0 p-[9%] text-moon">
        <span className="block font-serif text-[clamp(14px,1.7em,40px)] font-black leading-tight">{s.songTitle}</span>
        <span className="mt-1 block text-[0.7em] opacity-80">{s.name}</span>
      </span>
    </span>
  );
}

/** 圓標文字太長時截斷，避免繞超過半圈 */
const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n)}…` : t);

/**
 * 黑膠唱片：溝槽＋圓標。圓標上半圈印歌名、下半圈印專輯名（沒有專輯名時印歌手）。
 * spinning 控制轉動；轉速 33⅓ rpm 的視覺近似（1.8 秒一圈）。
 */
export function Vinyl({ s, spinning = false, className = "" }: { s: RecordInfo; spinning?: boolean; className?: string }) {
  const top = clip(s.songTitle, 12);
  const bottom = clip(s.album ?? s.songArtist, 14);
  const uid = `v-${s.id}`;
  const entered = useEntered();
  return (
    <span
      aria-hidden
      className={`block aspect-square rounded-full shadow-[0_12px_40px_-8px_rgba(0,0,0,0.8)] ${className}`}
      style={{
        background:
          "conic-gradient(from 210deg, rgba(190,235,255,.0) 0 8%, rgba(190,235,255,.16) 12%, rgba(190,235,255,0) 17% 55%, rgba(190,235,255,.12) 60%, rgba(190,235,255,0) 65%), repeating-radial-gradient(circle, #06080c 0, #06080c 1.5px, #151c28 2.4px, #06080c 3.2px)",
        animation: "spin 1.8s linear infinite",
        animationPlayState: spinning ? "running" : "paused",
      }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <path id={`${uid}-t`} d="M 31 50 A 19 19 0 0 1 69 50" />
          <path id={`${uid}-b`} d="M 28.5 50 A 21.5 21.5 0 0 0 71.5 50" />
          <clipPath id={`${uid}-c`}>
            <circle cx="50" cy="50" r="25" />
          </clipPath>
        </defs>
        <circle cx="50" cy="50" r="25" fill={s.accentColor} />
        {/* SVG 的 <image> 不能 lazy，會在開場時就下載；等進站後再放上去 */}
        {s.cover && entered && (
          <image href={s.cover} x="25" y="25" width="50" height="50" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}-c)`} opacity="0.55" />
        )}
        <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(248,250,252,.45)" strokeWidth="0.4" />
        <g fill="#F8FAFC" style={{ paintOrder: "stroke" }} stroke="rgba(0,18,24,.55)" strokeWidth="0.8" fontWeight={700}>
          <text fontSize="5.6" textAnchor="middle">
            <textPath href={`#${uid}-t`} startOffset="50%">
              {top}
            </textPath>
          </text>
          <text fontSize="4" textAnchor="middle" fontWeight={500} dominantBaseline="hanging">
            <textPath href={`#${uid}-b`} startOffset="50%">
              {bottom}
            </textPath>
          </text>
        </g>
        <circle cx="50" cy="50" r="1.6" fill="#001218" />
      </svg>
    </span>
  );
}
