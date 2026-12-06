import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/lib/site";
import { THEME } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "關於電影節｜主題理念與指導、執行單位",
  description: `關於 2027 中興星空電影節「${THEME}」：由國立中興大學、國立中興大學國際事務處指導，2027 年 3 月 19–20 日於國立中興大學舉行的戶外電影節。主題理念、指導與執行單位、官方社群。`,
  path: "/about",
});

export default function AboutPage() {
  const { email, instagram, threads } = site.contact;
  const handle = "nchu_intuitive_observer";
  const socials = [
    { label: "Instagram", href: instagram },
    { label: "Threads", href: threads },
  ].filter((s) => s.href);

  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "關於電影節", path: "/about" }])]} />
      <PageHero
        eyebrow="About"
        title={
          <>
            <span className="block">中興星空電影節</span>
            <span lang="en" className="mt-2 block font-sans text-[15px] font-semibold uppercase tracking-[0.25em] text-mist/80 md:text-xl">
              NCHU Film Festival
            </span>
          </>
        }
      />

      <section aria-label="電影節簡介" className="container-x">
        <div className="mx-auto grid max-w-3xl gap-5 text-[15px] leading-loose text-mist/90 sm:text-base md:text-[17px]">
          <p className="reveal">
            中興星空電影節由國立中興大學興意點團隊執行，致力於在校園中打造一個讓國際學生與在地學生相遇的場域。以戶外草地放映為核心，結合星空市集、概念展覽、現場演出與映後講座，舉辦四年來，每年參與人數皆超過兩千人。
          </p>
          <p className="reveal">
            我們相信電影是跨越語言與文化的共同語言。透過主題策展與免費放映，選映具議題意識、關照移動與認同經驗的作品，並邀請影視工作者與觀眾面對面交流，讓不同背景的人在同一部電影裡看見彼此，也看見自己。中興大學雖無影視科系，我們仍希望以學生的視角持續策展，讓在星空下看電影，成為屬於中興的校園傳統。
          </p>
        </div>
      </section>

      <section aria-labelledby="what-h" className="container-x mt-24">
        <SectionHeading id="what-h" index={1} eyebrow="What" title="一個讓異鄉人與在地人坐在同一片草地上的夜晚" />
        <div className="mt-8 grid max-w-3xl gap-5 text-[15px] leading-loose text-mist/90 sm:text-base md:text-[17px]">
          <p className="reveal">
            中興星空電影節從校園裡的國際交流出發。在中興大學，來自不同國家的學生與在地學生共享同一座校園，卻不一定有機會坐下來，看同一部電影、聊同一件事。
          </p>
          <p className="reveal">
            兩天的活動包含兩部電影的星空放映、《美國女孩》導演阮鳳儀映後講座、「泅」與「涯」兩大概念展區、22 攤市集、現場演出與快閃遊戲。「波紋的音像」收集一首首歌與關於「水」和「歸屬感」的故事，現場設置在主視覺 TRUSS 牆後，線上也能在黑膠互動館聆聽。
          </p>
        </div>
      </section>

      <section aria-labelledby="org-h" className="container-x mt-24">
        <SectionHeading id="org-h" eyebrow="Organizers" title="指導與執行單位" />
        <div className="mt-8 grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="card reveal p-6 md:p-8">
            <h3 className="text-xs tracking-widest text-dim">指導單位</h3>
            <ul className="mt-5 grid gap-6 sm:grid-cols-2">
              {site.advisors.map((o) => (
                <li key={o.name} className="grid content-start gap-3">
                  <Image src={o.logoImg} alt={`${o.name} 標誌`} width={o.logoW} height={o.logoH} className="h-12 w-auto max-w-full object-contain object-left" />
                  <div>
                    <p className="text-lg font-bold">
                      <a href={o.url} target="_blank" rel="noopener" className="hover:text-glow">
                        {o.name}
                      </a>
                    </p>
                    <p className="text-sm text-dim">{o.nameEn}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card reveal p-6 md:p-8" style={{ "--d": "80ms" } as React.CSSProperties}>
            <h3 className="text-xs tracking-widest text-dim">執行單位</h3>
            <div className="mt-5 flex items-center gap-5">
              <Image src={site.producer.logoImg} alt={`${site.producer.name} 標誌`} width={site.producer.logoW} height={site.producer.logoH} className="h-14 w-auto object-contain" />
              <div>
                <p className="text-lg font-bold">
                  {site.producer.name.replace(site.producer.nameEn, "").trim()}{" "}
                  <span className="whitespace-nowrap">{site.producer.nameEn}</span>
                </p>
                <p className="text-sm text-dim">{site.producer.role}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="io-h" className="container-x mt-24">
        <SectionHeading id="io-h" eyebrow="Intuitive Observer" title="關於興意點" />
        <div className="mt-8 grid max-w-3xl gap-5 text-[15px] leading-loose text-mist/90 sm:text-base md:text-[17px]">
          <p className="reveal">
            興意點（Intuitive Observer）由一群對校園活動策劃與執行充滿熱情的中興大學學生自主組成，為非隸屬學生會或校內社團的學生團隊。團隊以「從學生的觀察與想法出發，創造校園中的交流機會」為初衷，透過電影、文化體驗與互動活動，將學生關注的議題及生活經驗轉化為可共同參與的校園活動。
          </p>
          <p className="reveal">
            自成立以來，團隊已成功與國際處合作籌辦四屆「興大國際星空電影節」，目前正在籌辦第五屆的活動，累積主題策展、影片授權洽談、跨單位協調、宣傳推廣及現場執行等實務經驗。活動除電影放映外，亦結合導演交流、市集與互動體驗，讓參與者透過多元形式接觸影像文化，並在觀影與交流中產生對話。其中，團隊曾邀請王小棣導演到校參與《魔法阿媽2》宣傳交流，並於活動前十一天確認出席後，完成相關流程安排、現場協調與宣傳發布，展現團隊的整合執行與臨場應變能力。
          </p>
          <p className="reveal">
            延續電影節的籌辦經驗，興意點期望持續將學生的創意與執行能量投入校園公共活動，結合校內資源及不同領域的合作，創造更多兼具文化內容、學習機會與參與樂趣的校園體驗。
          </p>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="card reveal flex flex-wrap items-center justify-between gap-5 p-6">
          <div>
            <h3 className="text-lg font-bold">團隊成員</h3>
            <p className="mt-1 text-sm text-dim">認識讓這場電影節發生的每一個人。</p>
          </div>
          <Link href="/team" className="btn btn-ghost">
            看團隊成員 <ArrowRight aria-hidden size={16} />
          </Link>
        </div>
      </section>

      <section aria-labelledby="follow-h" className="container-x mt-24">
        <SectionHeading id="follow-h" eyebrow="Follow" title="追蹤我們" />
        <p className="reveal mt-4 text-mist/90">最新消息、片單與活動花絮，都會先發在興意點的社群帳號。</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {socials.map((s, i) => (
            <li key={s.label} className="reveal" style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener"
                className="card group flex items-center justify-between gap-4 p-6 transition-colors hover:border-glow/50"
              >
                <span>
                  <span className="block text-xs tracking-widest text-dim">{s.label}</span>
                  <span className="mt-1 block text-lg font-bold transition-colors group-hover:text-glow">@{handle}</span>
                </span>
                <ArrowUpRight aria-hidden size={20} className="shrink-0 text-dim transition-colors group-hover:text-glow" />
              </a>
            </li>
          ))}
        </ul>
        {email && (
          <p className="reveal mt-5 flex items-center gap-3 text-mist/90">
            <Mail aria-hidden className="text-glow" size={20} />
            <a href={`mailto:${email}`} className="hover:text-glow">
              {email}
            </a>
          </p>
        )}
      </section>
    </>
  );
}
