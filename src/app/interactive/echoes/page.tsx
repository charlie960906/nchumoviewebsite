import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { staff, withCovers } from "@/lib/staff";
import { abs } from "@/lib/site";
import { breadcrumbLd } from "@/lib/jsonld";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import Echoes from "@/components/echoes/Echoes";
import JsonLd from "@/components/JsonLd";
import { ECHOES_CONCEPT } from "@/lib/echoes-concept";

export const metadata: Metadata = pageMeta({
  title: "波紋的音像 Echoes of Home｜黑膠互動館",
  description: "「波紋的音像」是中興星空電影節的黑膠互動體驗：用一段文字、一首歌曲，寫下與「水」以及「歸屬感」有關的回憶，化為一張黑膠。在唱片櫃裡翻找、取出唱片，聆聽音樂並閱讀屬於某個人的情感波紋。",
  path: "/interactive/echoes",
});

export default async function EchoesPage() {
  const records = await withCovers(staff);
  const crumbs = [
    { name: "線上互動館", path: "/interactive" },
    { name: "波紋的音像", path: "/interactive/echoes" },
  ];
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "波紋的音像 Echoes of Home",
    itemListElement: staff.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${s.storyTitle}（${s.name}）`,
      url: abs(`/interactive/echoes?r=${encodeURIComponent(s.id)}`),
    })),
  };

  return (
    <>
      <JsonLd data={[listLd, breadcrumbLd(crumbs)]} />
      <PageHero
        eyebrow="Echoes of Home"
        title="波紋的音像"
        summary={`每一張黑膠，都是一段與「水」和「歸屬感」有關的回憶：
一首歌，加上一段文字。在唱片櫃裡翻找這 ${staff.length} 張黑膠，取出一張——
唱片放上唱盤，音樂開始播放，那個人的故事也跟著展開。`}
      />

      <section aria-label="黑膠唱片櫃互動" className="container-x">
        <Echoes staff={records} grid />
      </section>

      {/* 概念：策展提供的正式文字（src/lib/echoes-concept.ts） */}
      <section aria-labelledby="concept-h" className="container-x mt-24 grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="concept-h" eyebrow="Concept" title="波紋的音像" />
          <p className="reveal mt-3 text-sm text-dim">刻在黑膠上的紋路，也是落在心裡的漣漪。</p>
        </div>
        <div className="max-w-2xl text-[17px] leading-[1.95] text-mist/90">
          {ECHOES_CONCEPT.paragraphs.map((p, i) => (
            <div key={i} className="mt-6 first:mt-0">
              <p className="reveal">{p}</p>
              {i === ECHOES_CONCEPT.quoteAfter && (
                <blockquote className="reveal my-10 border-l-2 border-glow/60 pl-6 font-serif text-xl leading-relaxed text-moon md:text-2xl">
                  {ECHOES_CONCEPT.quote}
                </blockquote>
              )}
            </div>
          ))}
        </div>
      </section>

    </>
  );
}
