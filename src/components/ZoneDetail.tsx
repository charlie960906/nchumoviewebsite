import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { type Zone, type ZoneRoom, zoneName } from "@/lib/zones";
import SectionHeading from "@/components/SectionHeading";
import LumaButton from "@/components/LumaButton";
import RoomPassage from "@/components/RoomPassage";
import { THEMES_DEV_PATH } from "@/lib/construction";

/** 展區頁完整內容（/themes/[zone]） */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** preview：Beta 預覽頁（/themes/siu_dev）用，返回連結改連到 /themes_dev */
export default function ZoneDetail({ z, preview }: { z: Zone; preview?: boolean }) {

  return (
    <>
      {/* 頁首：以展區代表色取代共用 PageHero 的藍色波紋 */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
            style={{ background: z.color }}
          />
        </div>
        <div className="container-x relative pb-12 pt-10 md:pb-16 md:pt-16">
          <Link href={preview ? THEMES_DEV_PATH : "/themes"} className="reveal inline-flex items-center gap-1.5 text-sm text-dim hover:text-glow">
            <ArrowLeft aria-hidden size={15} /> 展區介紹
          </Link>
          <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
            <span
              aria-hidden
              className="reveal font-serif text-[120px] font-bold leading-[0.9] md:text-[176px]"
              style={{ color: z.color, textShadow: `0 0 40px ${z.color}66`, ...d(60) }}
            >
              {z.char}
            </span>
            <div className="pb-2 md:pb-4">
              <p className="eyebrow reveal" style={{ color: z.color, ...d(60) }}>
                Zone · {z.roman}
              </p>
              <h1 className="reveal mt-2 font-serif text-[32px] font-bold tracking-wide md:text-[44px]" style={d(120)}>
                展區「{zoneName(z)}」
                <span className="mt-1 block text-xl font-normal text-mist md:text-2xl">{z.subtitle}</span>
              </h1>
            </div>
          </div>
          <p className="reveal mt-7 max-w-2xl text-[17px] text-mist/90" style={d(180)}>
            {z.summary}
          </p>
          <div className="reveal mt-7 flex flex-wrap gap-3" style={d(240)}>
            <LumaButton source={`themes-${z.slug}`} />
            <Link href="/guide#map" className="btn btn-ghost">
              看場地地圖
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="idea-h" className="container-x">
        <SectionHeading id="idea-h" eyebrow="Concept" title={`為什麼是「${z.char}」`} />
        <blockquote className="prose-poem reveal mt-6 max-w-2xl border-l-2 pl-5 text-lg text-moon" style={{ borderColor: `${z.color}80` }}>
          {z.intro}
        </blockquote>
      </section>

      <section aria-labelledby="rooms-h" className="container-x mt-24 md:mt-28">
        <SectionHeading id="rooms-h" eyebrow="Explore → Arrive" title={`兩個空間：${z.rooms[0].char} → ${z.rooms[1].char}`} />
        <p className="reveal mt-4 max-w-2xl text-mist/90">
          展區「{z.char}」由兩個空間組成。先走進「{z.rooms[0].char}」的提問，再抵達「{z.rooms[1].char}」的答案。
        </p>
        <ol className="mt-10 grid gap-6">
          {z.rooms.map((r, i) => (
            <li key={r.id} id={r.id} className="reveal scroll-mt-24" style={d(i * 100)}>
              <article className="card grid gap-6 p-6 md:grid-cols-[auto_1fr] md:gap-10 md:p-10">
                <div className="flex items-center gap-5 md:w-44 md:flex-col md:items-start md:gap-3">
                  <span aria-hidden className="font-serif text-[96px] font-bold leading-none md:text-[128px]" style={{ color: z.color }}>
                    {r.char}
                  </span>
                  <span className="font-mono text-sm text-dim">{r.roman}</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3">
                    <span className="tag" style={{ borderColor: `${z.color}80`, color: z.color }}>
                      {r.phase}
                    </span>
                    <span className="text-xs tracking-widest text-dim">空間 {i + 1} / 2</span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-bold md:text-[28px]">展區「{r.char}」</h3>
                  <p className="mt-4 flex-1 text-mist/90">{r.desc}</p>
                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                    <a href={`#${r.id}-plan`} className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline" style={{ color: z.color }}>
                      看空間規劃與展品 <ArrowRight aria-hidden size={15} className="rotate-90" />
                    </a>
                    <Link href={r.action.href} className="inline-flex items-center gap-1.5 text-sm font-bold text-glow hover:underline">
                      {r.action.label} <ArrowRight aria-hidden size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>

      <RoomProposalSection z={z} r={z.rooms[0]} index={0} />
      {/* 兩個空間之間的過場：從第一個空間走進第二個空間 */}
      <RoomPassage z={z} />
      <RoomProposalSection z={z} r={z.rooms[1]} index={1} />
    </>
  );
}

/** 單一空間的提案內容：概念、參展動線、展品、裝飾 */
function RoomProposalSection({ z, r, index }: { z: Zone; r: ZoneRoom; index: number }) {
  const p = r.proposal;
  const hid = `${r.id}-plan-h`;
  return (
    <section id={`${r.id}-plan`} aria-labelledby={hid} className="container-x mt-24 scroll-mt-24 md:mt-28">
      <div className="flex items-end gap-5">
        <span aria-hidden className="font-serif text-[72px] font-bold leading-none md:text-[96px]" style={{ color: z.color }}>
          {r.char}
        </span>
        <div className="pb-1">
          <p className="eyebrow" style={{ color: z.color }}>
            Space {index + 1} · {r.roman}
          </p>
          <h2 id={hid} className="mt-1 font-serif text-[28px] font-bold tracking-wide md:text-[36px]">
            空間「{r.char}」的規劃
          </h2>
        </div>
      </div>
      <p className="reveal mt-6 max-w-3xl font-serif text-xl leading-relaxed text-moon md:text-2xl">{p.tagline}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h3 className="text-xs font-bold tracking-[0.2em] text-dim">CONCEPT・展區概念</h3>
          <div className="mt-4 space-y-4 leading-loose text-mist/90">
            {p.concept.map((para, k) => (
              <p key={k} className="reveal" style={d(k * 60)}>
                {para}
              </p>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-10">
          <div>
            <h3 className="text-xs font-bold tracking-[0.2em] text-dim">ROUTE・參展動線</h3>
            <ol className="mt-4 space-y-3">
              {p.route.map((step, k) => (
                <li key={k} className="reveal flex gap-4" style={d(k * 50)}>
                  <span
                    aria-hidden
                    className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-xs"
                    style={{ borderColor: `${z.color}80`, color: z.color }}
                  >
                    {k + 1}
                  </span>
                  <span className="text-mist/90">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <h3 className="mt-14 text-xs font-bold tracking-[0.2em] text-dim">EXHIBITS・展品</h3>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {p.exhibits.map((ex, k) => (
          <li key={ex.name} className="card reveal p-5 md:p-6" style={d(k * 60)}>
            <h4 className="font-serif text-lg font-bold" style={{ color: z.color }}>
              {ex.name}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-mist/90">{ex.body}</p>
          </li>
        ))}
      </ul>

      {p.decor && p.decor.length > 0 && (
        <p className="reveal mt-6 text-sm text-dim">
          <span className="mr-2 font-bold tracking-widest">空間佈置</span>
          {p.decor.join("・")}
        </p>
      )}
    </section>
  );
}
