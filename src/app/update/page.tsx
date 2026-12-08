import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { breadcrumbLd } from "@/lib/jsonld";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = pageMeta({
  title: "網站更新紀錄",
  description: `${site.fullName}網站更新紀錄。`,
  path: "/update",
});

const updates = [
  {
    date: "12/08 20:57",
    version: "Beta2026.12.08.24",
    summary:
      "「線上互動館」改名為「波紋的音像」，入口直接進入唱片櫃；「波紋的音像」新增一張黑膠（滯留鋒）；活動與市集頁移除唱片櫃區塊，內容更聚焦在市集與節目；展區施工中畫面改為簡潔的命令列樣式。",
  },
  {
    date: "12/08 20:21",
    version: "Beta2026.12.08.22",
    summary:
      "文章專欄新增《秋月》電影分析，文章內加入插圖與參考連結；策展論述三篇置頂；文章專欄改為 Instagram 風格的格狀列表，長按可放大預覽，並修正手機長按會選到文字；撕下的電影票根圖片改為與畫面上的票根同比例。",
  },
  {
    date: "12/06 21:41",
    version: "Beta2026.12.06.19",
    summary:
      "新增「文章專欄」，可在站內閱讀電影分析與策展論述全文（含目錄與分享），首頁加入最新文章；首頁前導短片預留區換成中興鵝攝影師，結尾改為電影票樣式的倒數；FAQ 播完最後一題會回到第一題；策展理念與兩大展區頁整理內容後，暫時改為「施工中」。",
  },
  {
    date: "12/03 19:10",
    version: "Beta2026.12.03.18",
    summary:
      "展區「泅」與「涯」介紹頁正式開放；策展理念頁新增「一滴水的旅程：佗？佇。傍？佮～」，以水的固、液、氣串起兩大展區與星場；「涯」的兩個空間改為先「佗」後「佇」。",
  },
  {
    date: "12/02 13:33",
    version: "Beta2026.12.02.16",
    summary: "優化搜尋結果呈現：以「中興星空電影節」為首，並補強「中興電影節」等常用搜尋名稱。",
  },
  {
    date: "12/02 13:23",
    version: "Beta2026.12.02.15",
    summary: "網站改由 Cloudflare Pages 部署，載入速度與快取效果更好。",
  },
  {
    date: "12/02 10:40",
    version: "Beta2026.12.02.14",
    summary:
      "標題字型改用源樣明體，電影票與頁尾標語改用辰宇落雁體；開場畫面等字型與首頁的魚都準備好才進站，非首屏內容改在進站後才載入。",
  },
  {
    date: "12/01 20:19",
    version: "Beta2026.12.01.13",
    summary: "電影片名字型補齊缺字，罕用字改為分塊下載，大幅縮小每一頁需要載入的字型樣式。",
  },
  {
    date: "12/01 19:03",
    version: "Beta2026.12.01.12",
    summary:
      "全站改用自架中文字型；「波紋的音像」改版為唱片櫃，取出黑膠即可播放並閱讀故事，首頁新增此區塊；內頁改為簡潔頁首；策展理念頁換上新版主視覺與「水所向」「泱合流」論述；關於頁新增興意點團隊介紹；優化手機版載入速度。",
  },
  {
    date: "11/25 20:06",
    version: "Beta2026.11.25.11",
    summary:
      "展區介紹頁暫時改為「施工中」畫面；導覽列加入下拉選單並與頁尾同步；團隊頁改依部門分區，部長排在最前，並標示兼任組別與職責。",
  },
  {
    date: "11/25 18:49",
    version: "Beta2026.11.25.10",
    summary:
      "第二部放映電影片單研擬中；星空市集改為品牌照片牆，點選即可查看攤商介紹；首頁與活動頁節目改為可拖拉的跑馬燈；《美國女孩》心理測驗更新為正式版；「波紋的音像」可直接播放 Spotify 歌曲。",
  },
  {
    date: "11/24 19:30",
    version: "Beta2026.11.24.09",
    summary: "團隊成員資料新增所在地顯示，並調整主持人名單。",
  },
  {
    date: "11/24 18:26",
    version: "Beta2026.11.24.08",
    summary: "撕下的電影票根圖片依裝置分成兩種版型：手機版改為橫式票根，與畫面上看到的票根一致，電腦版維持直式。",
  },
  {
    date: "11/24 18:07",
    version: "Beta2026.11.24.07",
    summary:
      "新增星空市集攤商介紹（卡片輪播與市集專頁，網址改為 /program/market）；活動與市集頁調整區塊順序；兩部電影改用官方劇情簡介，首頁放映卡片加上劇照；關於頁改版並新增 Instagram、Threads 追蹤連結；導覽列選單重新排序，頁尾導覽與導覽列同步；修正手機版電影票翻面與 FAQ 版面。",
  },
  {
    date: "11/24 11:49",
    version: "Beta2026.11.24.06",
    summary:
      "全站更名為「中興星空電影節」；新增首次進站加載畫面；電影介紹頁改為可翻面、可撕票根的電影票樣式並補齊片目資料；FAQ 改為播放器樣式並預留影展周邊；時間表加入翻牌切換效果；策展理念頁加入〈漣之形〉與主視覺設計論述；加入 GA4 事件追蹤，並優化手機版與載入效能。",
  },
  {
    date: "11/21",
    version: "Beta2026.11.21.01",
    summary: "更新網站整體視覺與互動體驗，完善主題、節目、展區、場地指引與線上互動內容，並補強 SEO 與網站資訊。",
  },
  {
    date: "11/16 20:21",
    version: "Beta2026.11.16.04",
    summary: "增加 Update 頁面紀錄網頁更新過程",
  },
  {
    date: "11/16 19:18",
    version: "Beta2026.11.16.03",
    summary: "更新版面配置（Hero 版內容置中）與首頁可愛魚魚漣漪呈現",
  },
  {
    date: "11/15 12:09",
    version: "Beta2026.11.15.02",
    summary: "使用 Gravatar 串接團隊成員頭像與自介",
  },
  {
    date: "11/14 23:45",
    version: "Beta2026.11.14.01",
    summary: "中興電影節網站上線",
  },
];

export default function UpdatePage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "網站更新紀錄", path: "/update" }])} />
      <PageHero eyebrow="Update" title="網站更新紀錄" summary="記錄中興電影節網站的版本更新與製作進程。" />

      <section aria-labelledby="updates-h" className="container-x">
        <SectionHeading id="updates-h" eyebrow="Changelog" title="更新紀錄" />
        <ol className="mt-8 grid gap-4">
          {updates.map((update) => (
            <li key={update.version} className="card grid gap-3 p-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
              <time className="font-mono text-sm text-glow">{update.date}</time>
              <div>
                <p className="font-mono text-xs tracking-wide text-dim">{update.version}</p>
                <p className="mt-1 text-mist">{update.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
