import { THEME, THEME_CHAR } from "@/lib/theme";
import StickyNote from "@/components/StickyNote";

/** 「泱」是什麼：辭典式三個義項（字義、意象、電影） */
const SENSES = [
  { tag: "字義", text: "水面泛起的漣漪。" },
  { tag: "意象", text: "水滴墜落水面泛起微波——人類在異鄉與家鄉之間摸索方向、尋覓歸屬的流動歷程。" },
  { tag: "電影", text: "電影是平靜的水面。因為觀者與創作者的情感交會，光影層疊出前行的路。" },
];

export default function ThemesHero({ eyebrow, afterIntro }: { eyebrow: string; afterIntro?: React.ReactNode }) {
  return (
    // -mt-16 pt-16：頁首延伸到透明導覽列後方，讓水光從畫面最上緣開始，導覽列與頁首之間沒有分界
    <section className="relative -mt-16 mb-16 overflow-hidden pt-16 md:mb-24">
      {/* 上方淡淡的水光（從導覽列後方往下漸淡） */}
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[64rem] -translate-x-1/2 rounded-full bg-tide/10 blur-3xl" />

      <div className="container-x relative">
        {/* 第一屏：「策展理念」置頂，泱 Ripple 導言＋注釋在剩餘空間垂直置中；撐滿視窗高度（扣掉導覽列），往下滑才看到 01 尋歸而覓屬 */}
        <div className="relative flex min-h-[calc(100svh-4rem)] flex-col pb-12 pt-8 md:pt-10">
          <div className="text-center">
            <p className="eyebrow reveal-now">{eyebrow}</p>
            <h1 className="reveal-now mt-3 font-serif text-[30px] font-black leading-tight tracking-wide md:text-[44px]" style={{ "--d": "60ms" } as React.CSSProperties}>
              策展理念<span className="sr-only">：{THEME}</span>
            </h1>
          </div>

          {/* 介紹：泱 Ripple 導言＋便利貼注釋（固液氣三態已併入下方「一滴水的旅程」） */}
          <div className="mx-auto flex w-full max-w-5xl flex-1 items-center py-10">
            <div className="w-full">
              <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-8">
                {/* 「泱 Ripple」字標（首頁同款排法）直接嵌在導言句首，放大凸顯；「水泱」帶注釋編號 */}
                <p className="reveal-now font-serif text-xl leading-[1.9] text-moon md:text-2xl md:leading-[1.9] lg:text-[22px]" style={{ "--d": "120ms" } as React.CSSProperties}>
                  <span className="mr-3 inline-flex items-baseline gap-2 align-baseline font-bold md:gap-3">
                    <span className="text-[56px] leading-none text-moon md:text-[72px]">{THEME_CHAR}</span>
                    <span className="text-3xl italic tracking-wide text-glow md:text-4xl">Ripple</span>
                  </span>
                  取台語「水泱
                  <sup className="ml-0.5 font-sans text-[0.5em] text-glow">
                    <a href="#note-1" aria-label="注釋一">①</a>
                  </sup>
                  」之意
                  <br />
                  ——水面泛起的漣漪，談人在異鄉與家鄉之間尋找歸屬的過程。
                </p>

                {/* 課本旁注做成便利貼：小字、編號、詞條加音讀；滑鼠移入或點一下放大，再點一下／點外面縮回 */}
                <div className="reveal-now relative z-20 mt-8 lg:mt-2" style={{ "--d": "200ms" } as React.CSSProperties}>
                  <StickyNote label="注釋：水泱">
                    <p className="note-label">注釋</p>
                    <dl id="note-1" className="scroll-mt-24">
                      <dt>
                        <span aria-hidden className="note-accent mr-1">①</span>
                        <b className="note-term">水泱</b>
                        <span className="note-dim ml-1.5">台語，音</span>
                        <span className="note-accent ml-1 whitespace-nowrap font-mono italic">tsuí-iann</span>
                        <span className="note-dim">。</span>
                      </dt>
                      {SENSES.map((s) => (
                        <dd key={s.tag} className="mt-1 pl-4">
                          <span className="note-dim">〔{s.tag}〕</span>
                          {s.text}
                        </dd>
                      ))}
                    </dl>
                  </StickyNote>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* 「泱 Ripple」導言下方：由頁面傳入（尋歸而覓屬） */}
        {afterIntro}
      </div>
    </section>
  );
}
