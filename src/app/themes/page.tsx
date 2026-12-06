import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ArrowDown } from "lucide-react";
import { THEME, THEME_CHAR } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import ThemesHero from "@/components/ThemesHero";
import SectionHeading from "@/components/SectionHeading";
import JsonLd from "@/components/JsonLd";
import StoryJourney from "@/components/StoryJourney";
import BelongArt from "@/components/BelongArt";
import UnderConstruction from "@/components/UnderConstruction";
import { THEMES_UNDER_CONSTRUCTION } from "@/lib/construction";

export const metadata: Metadata = pageMeta({
  title: "策展理念",
  description: `「${THEME}」策展理念：展區「泅 Siû」談親情與友情（傍、佮），展區「涯 Giâ」談家與土地認同（佗、佇），以水的固、液、氣三態串起從提問到抵達的敘事。`,
  path: "/themes",
});

/** 主視覺（Truth 版）設計論述 */
const KV_POINTS = [
  {
    title: "雋刻流向",
    body: "水面流動的紋理轉化為線條與軌跡，縫合於具體圖像與後設概念之間，層層擴散、若隱若現；自此水跳脫自然元素的限制，得以承載時間、運送生命。水流經、停留與相遇時會孕育移動的刻痕，是人類向外侵蝕，也向內堆砌的證明。",
  },
  {
    title: "拼洄剪憶",
    body: "打碎後，重新組構錯落的時空影像，找尋歸屬的時間線被鋪展開來；燈塔、街景、聚落、行走的人群與飛鳥彼此對談。剝裂後漸融，讓現實與記憶揉搓在一起；拾掇又再造，浮泛出土地與故鄉的曖昧輪廓，人類則伏地前行。",
  },
  {
    title: "零彩主義",
    body: "黑、白、灰隱晦地勾勒模糊情感，試圖熬煉人類原始的質地與層次；當色彩被刻意收斂，水的藍韻成為視線的停滯點，漫流的念想便從碎影中熠熠湧光。或許追逐的狀態難以提取過多的鮮明，人類總在無光也無彩的路上孤注一擲。",
  },
];

/** 水所向：尋歸而覓屬概念論述 */
const BELONG_POINTS = [
  {
    title: "水可以去任何地方",
    body: [
      "該如何定義「歸屬」與「尋覓」？「歸」代表人們主動尋找一個能回去、停留之處；「屬」則是一段關係的產生，當我們與地方的文化、群體產生情感對話時，會發現自己也成為了地方的一部分。「尋」是尚未有明確方向的探索，試圖從縫隙間摸清方位；「覓」則是有所經歷後，逐漸看見自己真正想找尋的事物，支撐我們永無休止地奔往、一如既往地成長、無所思念地迷茫，最終找到歸屬。",
    ],
  },
  {
    title: "人：思索何謂歸屬？何從歸屬？",
    quote: "生命是一段無限遠流的時間，時間則像一種永不回頭的水。",
    body: [
      "無數次的告別與勇往使我們和來自不同背景、語言，土地與文化之人擦肩而過，自身重量似乎也變得極其重要。陷落時就屬於此地嗎？抑或是我們一生都必須尋找那個無從估算距離的目的地？",
    ],
  },
  {
    title: "土地：形塑人",
    quote: "一方水土養一方人。",
    body: [
      "一個地方的自然環境、生活方式與歷史流變，孕育出美麗的生命與獨特風光，也形塑了屬於當地人的飲食習性、方言與生活記憶――當人類走進土地時，土地也走進我們的生命。",
    ],
  },
  {
    title: "情感：人賦予歸屬",
    quote: "朝新的方向，從不存在過那樣；慢慢有光，奮力上游。",
    body: [
      "歸屬感可以被緩慢且溫柔地建立，也可能懸在我們搖搖欲墜的心尖。生於這座島嶼的人們離開時，也許會有無以計數的瞬間，重新在腦海捕撈到閃著光的家鄉、眷戀著被海水緊緊守護的小島。",
    ],
  },
];

export default function ThemesPage() {
  if (THEMES_UNDER_CONSTRUCTION)
    return (
      <>
        <JsonLd data={breadcrumbLd([{ name: "策展理念", path: "/themes" }])} />
        <UnderConstruction
          char={THEME_CHAR}
          accent="var(--color-glow)"
          eyebrow="Curatorial Theme"
          title="策展理念"
          subtitle={THEME}
          path="themes"
          building="「尋歸而覓屬」與「一滴水的旅程」"
        />
      </>
    );
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "策展理念", path: "/themes" }])} />
      <ThemesHero
        eyebrow="Curatorial Theme"
        afterIntro={
          /* 尋歸而覓屬（概念論述）：放在「泱 Ripple」導言正下方 */
          <section aria-labelledby="belong-h" className="scroll-mt-24 pt-8">
            <SectionHeading id="belong-h" index={1} eyebrow="概念論述 · Belonging" title="尋歸而覓屬" />
            {/* 四個面向：上下單欄，左右交錯（1、3 文字在左；2、4 文字在右，文字一律靠左對齊）；空出的另一側放主題線條動畫。手機：文字在上、圖在下 */}
            <ol className="mt-10 space-y-16 md:space-y-20">
              {BELONG_POINTS.map((p, i) => (
                <li
                  key={p.title}
                  className={`reveal grid items-center gap-6 md:gap-12 ${i % 2 === 1 ? "md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"}`}
                  style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
                >
                  <div className={i % 2 === 1 ? "md:order-2" : ""}>
                    <h3 className="font-serif text-2xl font-black leading-snug tracking-wide text-moon">
                      <span aria-hidden className="mb-2 block text-2xl text-glow">≋</span>
                      {p.title}
                    </h3>
                    {p.quote && (
                      <blockquote className="mt-4 font-serif leading-relaxed text-glow">「{p.quote}」</blockquote>
                    )}
                    {p.body.map((t) => (
                      <p key={t} className="mt-4 leading-loose text-mist/90">{t}</p>
                    ))}
                  </div>
                  <BelongArt index={i} className={`mx-auto w-full max-w-[16rem] md:max-w-none ${i % 2 === 1 ? "md:order-1" : ""}`} />
                </li>
              ))}
            </ol>
          </section>
        }
      />

      <section aria-labelledby="kv-h" className="container-x mt-24 md:mt-28">
        <SectionHeading id="kv-h" index={2} eyebrow="Key Visual" title="主視覺：設計論述" />
        <figure className="reveal mt-8">
          {/* 靜態匯出沒有圖片最佳化，自備 1200 / 2400 兩種寬度的 WebP（原始 PNG 在 原始素材/） */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/photo/main-visual-2400.webp"
            srcSet="/photo/main-visual-1200.webp 1200w, /photo/main-visual-2400.webp 2400w"
            sizes="(min-width: 1280px) 1200px, 100vw"
            alt={`${THEME} 主視覺：灰白紙紋與格線上拼貼燈塔、台北 101、老街屋頂、城市人群與飛鳥，三個藍色人影站在岩岸望向藍色圓光；右側以水平細線構成「${THEME_CHAR}」字，下方一圈圈水紋，標示 2027 年 3 月 19 日至 20 日於中興大學行政後草舉行。`}
            width={2400}
            height={1004}
            decoding="async"
            className="h-auto w-full rounded-2xl border border-white/10 shadow-2xl shadow-black/40"
          />
        </figure>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {KV_POINTS.map((p, i) => (
            <li key={p.title} className="reveal" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
              <h3 className="font-serif text-2xl font-black tracking-wide text-moon">
                <span aria-hidden className="mr-2 text-glow">≋</span>
                {p.title}
              </h3>
              <p className="mt-3 leading-loose text-mist/90">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="journey-h" className="mt-24 md:mt-28">
        <div className="container-x">
        <SectionHeading id="journey-h" index={3} eyebrow="A Drop's Journey" title="一滴水的旅程：佗？佇。傍？佮～" />
        <div className="mt-6 max-w-3xl space-y-4 text-mist/90">
          {/* 原頁首「固、液、氣」三態清單併入此段 */}
          <p className="reveal font-serif text-xl leading-relaxed text-moon md:text-2xl">
            一滴水經過固、液、氣，落成兩大展區：
            <br />
            固是落地的「涯」，液是流動的星場，氣是滲透的「泅」。
          </p>
          <p className="reveal">
            一滴水落到土地上，對這份連結打上問號；住下、生活，才確定歸屬從何而來。接著滲成地下水、流進河川，與其他水滴一起往下游，在一個個分岔口做出選擇；最後游到出海口，帶著勇氣出海，也知道隨時能回來，再化為水氣，落成下一滴雨。
          </p>
          <p className="reveal">
            水有三種形態，歸屬也是。四個人字旁的台語字，把這段旅程寫成人的故事：從一個問號開始，經過一個句點、另一個問號，最後停在一道沒有寫完的波浪號。
          </p>
        </div>
        <p className="reveal mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-glow">
          往下捲，跟著水走 <ArrowDown aria-hidden size={15} />
        </p>
        </div>
        {/* 原「三態 × 場域 × 四字」清單與 Prologue 捲動動畫合併：文字併入 StoryJourney 各段，四字各自連到展區頁對應空間 */}
        <StoryJourney labelledBy="journey-h" />
      </section>

    </>
  );
}
