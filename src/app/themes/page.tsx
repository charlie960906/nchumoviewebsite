import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { THEME, THEME_CHAR } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import { zoneName, zonePath, zones } from "@/lib/zones";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import JsonLd from "@/components/JsonLd";
import StoryJourney from "@/components/StoryJourney";

export const metadata: Metadata = pageMeta({
  title: "策展理念",
  description: `「${THEME}」策展理念：展區「泅 Siû」談親情與友情（傍、佮），展區「涯 Giâ」談家與土地認同（佇、佗），以水的固、液、氣三態串起從提問到抵達的敘事。`,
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

/** 泱合流：活動形式介紹（水 → 沝 → 淼 → 㵘 → 泱，水字逐漸增多） */
const FORMATS = [
  {
    name: "電影放映",
    char: "水",
    body: "兩部柔軟的電影被青春裹的暖和，隱然發光，「年少」猶若一段尚未定向的流體，在未知的邊界反覆碰撞、分岔與延伸；有人向著崩解的世界尋找出口，有人循著未完成的旋律聚攏。那些無以言表的惶惑、躁動與憧憬，成為生命裡難以褪去的印記；或許歸屬並非一處靜止的終點，而是在流離之中與他者共振，聽見自己與世界彼此應答的聲音。",
  },
  {
    name: "概念展區",
    char: "沝",
    body: "互動式概念展區以「人」與「地」作為兩道探問的起點，並從「泅」與「涯」延伸四種歸屬的面向。「泅」取自人在水中游動的姿態，既是向前探索，也是載浮載沉的徘徊，映照親情與友情之間親密、依附、拉扯與疏離的複雜關係；「涯」則指向邊際與界線，將家、身份與土地認同納入討論，思忖人如何在不同的疆界、記憶與文化之間，尋找能夠安放自身的位置。",
  },
  {
    name: "星空市集",
    char: "淼",
    body: "物件承載著記憶，飲食牽引著遠方，市集是一處暫時匯聚的水域，容納不同的生活樣貌與生命經驗，讓原本各自流動的故事，在此交叉、碰撞，又緩緩洄游。歸屬並不總是來自熟悉的水土，也可能藏身於一次駐足、一場相遇，或一份被傳遞的心意；人群沿著各自的軌跡流動，日常便有了新的形狀；每次相遇，也都成為漣漪向外擴散的起點。",
  },
  {
    name: "快閃遊戲",
    char: "㵘",
    body: "將水化作遊戲的媒介，交換各自的生活經驗與文化記憶。一顆在水面漂浮的球，一場關於水的趣味問答，陌生的彼此，在短暫的互動裡有了交會的理由。臺灣學生與國際學生能在此相遇，讓不同的語言、文化與故事如湧水般匯流，成為一段可以帶走的記憶。當人群再次流動，漣漪也將越過原本的邊界，往更遠的地方延伸。",
  },
  {
    name: "沉浸體驗",
    char: "泱",
    body: "以固、液、氣作為敘事的三種狀態，將歸屬的感知拆解為停留、流動與滲透。我們都在陌生的水域裡反覆尋找方向；而當一切經歷沉澱、消散，又以另一種形態回到生命之中，才發現所謂的歸屬，從來不只存在於抵達的那一刻。觀眾不被安置於單一的展演空間，而是散落在互動展區與市集之間，牽引出不同的記憶與扣問，並成為故事本身。",
  },
];

export default function ThemesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "策展理念", path: "/themes" }])} />
      <PageHero
        eyebrow="Curatorial Theme"
        title={`策展理念：${THEME}`}
        summary={`「${THEME}」取台語「水泱 tsuí-iann」
（水面漣漪）之意，
談人在異鄉與家鄉之間尋找歸屬的過程。
現場以「泅」與「涯」兩大展區呈現：
前者關於親情與友情，
後者關於家與土地認同，各自從「探索」走到「抵達」。`}
      >
        {zones.map((z) => (
          <Link key={z.slug} href={zonePath(z)} className="btn btn-ghost">
            {zoneName(z)}
          </Link>
        ))}
      </PageHero>

      <section aria-labelledby="what-h" className="container-x">
        <div className="max-w-3xl">
          <SectionHeading id="what-h" index={1} eyebrow="What" title="一個讓異鄉人與在地人坐在同一片草地上的夜晚" />
          <div className="mt-5 grid gap-4 text-mist/90">
            <p className="reveal">
              中興星空電影節從校園裡的國際交流出發。在中興大學，來自不同國家的學生與在地學生共享同一座校園，卻不一定有機會坐下來，看同一部電影、聊同一件事。
            </p>
            <p className="reveal">
              2027 年的主題「{THEME}」取台語「水泱 tsuí-iann」之意——水面上的漣漪。我們相信每個人在離家與回家之間，都曾泛起過這樣的波紋；而電影，是讓這些波紋彼此遇見的水面。
            </p>
            <p className="reveal">
              兩天的活動包含兩部電影的星空放映、《美國女孩》導演阮鳳儀映後講座、「泅」與「涯」兩大概念展區、22 攤市集、現場演出與快閃遊戲。「波紋的音像」收集一首首歌與關於「水」和「歸屬感」的故事，現場設置在主視覺 TRUSS 牆後，線上也能在黑膠互動館聆聽。
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="idea-h" className="container-x mt-24 md:mt-28">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
          <div aria-hidden className="reveal relative mx-auto grid h-56 w-56 place-items-center lg:mx-0">
            {[0, 1, 2].map((i) => (
              <span key={i} className="absolute inset-0 animate-ripple-out rounded-full border border-glow/40" style={{ animationDelay: `${i * 0.8}s` }} />
            ))}
            <span className="font-serif text-[120px] font-bold leading-none text-moon">{THEME_CHAR}</span>
          </div>
          <div>
            <SectionHeading id="idea-h" index={2} eyebrow="Core Idea" title="電影是平靜的水面" />
            <p className="reveal mt-5 text-mist/90">
              因為觀者與創作者的情感交會，光影層疊出前行的路。「{THEME_CHAR}」象徵水滴墜落水面泛起微波——人類在異鄉與家鄉之間摸索方向、尋覓歸屬的流動歷程。
            </p>
            <figure className="reveal mt-8 border-l-2 border-glow/50 pl-5">
              <figcaption className="text-sm tracking-[0.2em] text-glow">漣之形 · 願你在漂泊裡仍能晤見流光</figcaption>
              <blockquote className="prose-poem mt-4 space-y-5 text-lg text-moon">
                <p>
                  家鄉的熟悉將我們磨得平滑，瞥視藏在細縫裡的幼芽，
                  <br />便會用盡全力往未知的光點滾動，
                  <br />直到一切開始重塑、生長；
                </p>
                <p>
                  來自異地的陌生卻又為我們刻出粗糙的紋樣，
                  <br />潮濕的草、碎石與遠方的氣味會從身體之間流瀉，
                  <br />雨落而日曬，念遠而歸家。
                </p>
                <p>
                  從未記述的里程會將我們的足跡疊得厚重，
                  <br />停留時發覺自己仍在尋找的路途上――。
                </p>
              </blockquote>
            </figure>
          </div>
        </div>
      </section>

      <section aria-labelledby="kv-h" className="container-x mt-24 md:mt-28">
        <SectionHeading id="kv-h" index={3} eyebrow="Key Visual" title="主視覺：設計論述" />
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

      <section aria-labelledby="belong-h" className="container-x mt-24 md:mt-28">
        <SectionHeading id="belong-h" index={4} eyebrow="水所向 · Belonging" title="尋歸而覓屬" />
        <div className="mt-6 max-w-3xl space-y-4 text-mist/90">
          <p className="reveal font-serif text-xl leading-relaxed text-moon">
            一部電影，讓人們並肩而坐，故事與人都跨越螢幕和我們產生連結。
          </p>
          <p className="reveal">
            本次電影節以「歸屬」與「尋覓」為核心概念，從「人」、「土地」、「情感」三大面向出發，探討人在不同地域與文化當中流動時，該如何尋找歸處，又該如何認定「歸屬感」的存在。
          </p>
          <p className="reveal">
            所謂的「歸屬感」並非只是依附於一個特定、抑或是實體的空間存在，而是持續流動的情感主體；或許我們都曾在不同的地方停留與移動，以迷茫為引、以尋覓為中心，記憶與歸途，都相互融合成漣漪的弧圓。
          </p>
        </div>
        <ol className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {BELONG_POINTS.map((p, i) => (
            <li key={p.title} className="reveal" style={{ "--d": `${(i % 2) * 120}ms` } as React.CSSProperties}>
              <h3 className="font-serif text-2xl font-black tracking-wide text-moon">
                <span aria-hidden className="mr-2 text-glow">≋</span>
                {p.title}
              </h3>
              {p.quote && (
                <blockquote className="mt-3 border-l-2 border-glow/50 pl-4 font-serif text-glow">「{p.quote}」</blockquote>
              )}
              {p.body.map((t) => (
                <p key={t} className="mt-3 leading-loose text-mist/90">{t}</p>
              ))}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="formats-h" className="container-x mt-24 md:mt-28">
        <SectionHeading id="formats-h" index={5} eyebrow="泱合流 · Formats" title="直到安穩的棲地開始液化" />
        <div className="mt-6 max-w-3xl space-y-4 text-mist/90">
          <p className="reveal">
            水的無限循環性，彷彿人類從出生開始便尋覓自身歸屬的歷程，我們有時漫無目的，有時也循序漸進。漣漪產生於水的基礎之上，向外擴散也向內收攏。
          </p>
          <p className="reveal">
            H₂O 不只是水的化學式，更由「<b className="text-moon">H</b>ome」「<b className="text-moon">To</b>」「<b className="text-moon">O</b>rigin」所拼湊而成，意味著 Home To Origin――帶著最純粹的狀態，歸往能容納各種情感與樣貌的「原生地」。「Home」是人類尋找的歸處，「Origin」則代表最初的自我。
          </p>
        </div>
        <p aria-hidden className="reveal mt-8 select-none font-serif text-lg tracking-[0.4em] text-glow/70">
          ˚ ✦ Home · · to · · Origin ✦ ˚ ★ 泱 ✦
        </p>
        <ol className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {FORMATS.map((f, i) => (
            <li key={f.name} className="reveal grid gap-4 py-8 md:grid-cols-[10rem_1fr] md:gap-10" style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
              <div className="flex items-baseline gap-4 md:block">
                <span aria-hidden className="font-serif text-6xl font-black leading-none text-moon md:text-7xl">{f.char}</span>
                <h3 className="font-serif text-xl font-bold tracking-wide text-glow md:mt-5">
                  {f.name}<span className="sr-only">．{f.char}</span>
                </h3>
              </div>
              <p className="leading-loose text-mist/90">{f.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="story-h" className="mt-24 md:mt-28">
        <div className="container-x">
          <SectionHeading id="story-h" index={6} eyebrow="Three States" title="沉浸式三態故事線：固 → 液 → 氣" />
          <p className="reveal mt-4 max-w-2xl text-mist/90">從一滴水「泱」開始，經過固、液、氣，最後落成「泅」與「涯」兩個展區。水有三種形態，歸屬也是。整個電影節——從網站到現場——都沿著這條線走。</p>
        </div>
        {/* 完整版：往下捲、鏡頭沿著水的旅程往右走（首頁 StatesScroll 為簡化版） */}
        <StoryJourney labelledBy="story-h" />
      </section>

    </>
  );
}
