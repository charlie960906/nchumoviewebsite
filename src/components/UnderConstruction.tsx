"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import TypingGoose from "@/components/TypingGoose";

type Props = {
  /** 大字（展區字或主題字） */
  char: string;
  accent: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  /** CMD 視窗裡的路徑，例如 themes\siu */
  path: string;
  /** 「正在敲出……」那一行要敲的內容 */
  building: string;
  summary?: string;
  /** 底部導覽按鈕；不需要時可省略 */
  links?: readonly { href: string; label: string; back?: boolean }[];
};

/**
 * 頁面施工中畫面：左邊是 Windows 命令提示字元（CMD）逐字打字，右邊是戴安全帽敲鍵盤的中興鵝。
 * 用在展區介紹的三頁（策展理念、泅、涯）；完工時把頁面換回原本的內容即可（見 src/lib/construction.ts）。
 */
export default function UnderConstruction({ char, accent, eyebrow, title, subtitle, path, building, summary, links = [] }: Props) {
  const prompt = `C:\\ripple\\${path}>`;
  const lines = [
    `${prompt}build`,
    `正在敲出${building}……`,
    "喀拉喀拉喀拉喀拉……",
    "頁面還在趕工中，敬請期待 ✦",
  ];
  const full = lines.join("\n");
  const restart = full.indexOf("喀拉");
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(full.length);
      return;
    }
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < full.length) {
        // 打字節奏：換行稍停、偶爾頓一下，像真的在敲
        t = setTimeout(tick, full[i - 1] === "\n" ? 520 : 45 + Math.random() * 90);
      } else {
        // 打完停一會兒，退回「喀拉喀拉」那行重敲，無限循環
        t = setTimeout(() => {
          i = restart;
          setN(i);
          t = setTimeout(tick, 600);
        }, 2600);
      }
    };
    t = setTimeout(tick, 500);
    return () => clearTimeout(t);
  }, [full, restart]);

  const done = n >= full.length;

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{ background: accent }}
        />
      </div>
      <div className="container-x relative pb-20 pt-10 md:pb-28 md:pt-16">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <span aria-hidden className="font-serif text-[120px] font-bold leading-[0.9] md:text-[176px]" style={{ color: accent }}>
            {char}
          </span>
          <div className="pb-2 md:pb-4">
            <p className="eyebrow" style={{ color: accent }}>
              {eyebrow} · Under construction
            </p>
            <h1 className="mt-2 font-serif text-[32px] font-bold tracking-wide md:text-[44px]">
              {title}
              <span className="mt-1 block text-xl font-normal text-mist md:text-2xl">{subtitle}・頁面施工中</span>
            </h1>
          </div>
        </div>

        {/* 左：CMD 視窗；右：敲鍵盤的鵝。手機上鵝在上、視窗在下 */}
        <div className="mt-10 grid max-w-4xl items-end gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="order-2 overflow-hidden rounded-md border border-white/20 bg-[#0c0c0c] shadow-2xl shadow-black/50 md:order-1">
            {/* 標題列 */}
            <div aria-hidden className="flex items-center gap-2 bg-[#1f1f1f] py-1.5 pl-3 text-xs text-white/80">
              <span className="grid h-4 w-4 place-items-center rounded-[3px] bg-black font-mono text-[9px] leading-none text-white ring-1 ring-white/40">
                C:\
              </span>
              <span className="truncate">NCH FILM FESTIVAL.RIPPLE - build {path}</span>
              <span className="ml-auto flex shrink-0 font-mono text-white/70">
                <span className="w-9 text-center">─</span>
                <span className="w-9 text-center">☐</span>
                <span className="w-9 text-center">✕</span>
              </span>
            </div>
            <p className="sr-only">{lines.slice(1).join("")}</p>
            <pre
              aria-hidden
              className="h-[17rem] overflow-hidden whitespace-pre-wrap break-all px-4 py-3 font-mono text-[14px] leading-relaxed text-[#cccccc] md:h-[14rem] md:text-[15px]"
            >
              <span className="text-white/45">
                {"NCH FILM FESTIVAL.RIPPLE 2027/03/19 - 2027/03/20\n\n"}
              </span>
              {full.slice(0, n)}
              <span
                className="ml-0.5 inline-block h-[0.25em] w-[0.6em] bg-[#cccccc] align-baseline animate-[caret_1s_steps(1)_infinite]"
                style={{ animationPlayState: done ? "running" : "paused" }}
              />
            </pre>
          </div>
          <div className="order-1 mx-auto w-44 text-mist md:order-2 md:w-full">
            <TypingGoose typing={!done} accent={accent} />
          </div>
        </div>

        {summary && <p className="mt-8 max-w-2xl text-[17px] text-mist/90">{summary}</p>}
        <p className="mt-3 text-sm text-dim">展區現場 3/19（五）15:00、3/20（六）14:00 起開放，免費入場。</p>

        {links.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="btn btn-ghost">
                {l.back && <ArrowLeft aria-hidden size={16} />} {l.label} {!l.back && <ArrowRight aria-hidden size={16} />}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
