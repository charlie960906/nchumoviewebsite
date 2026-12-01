import { crewMember } from "@/lib/crew";
import { accentOf, echoSubmissions, spotifyTrackId } from "@/lib/echo-submissions";

/**
 * 波紋的音像（Echoes of Home）— 黑膠資料（由繳交資料庫 + 團隊名單組合而成）。
 *
 * ★ 工作人員的歌與故事請填在 echo-submissions.ts，不要改這裡。
 *   這裡把每筆繳交和 crew.ts 的團隊名單合併：名字、組別自動帶入。
 * ★ 真實繳交少於 MIN_REAL 張時，唱片櫃後面用下方 sampleStaff（示範黑膠）補滿，頁面會標示示範內容；
 *   繳交夠多之後示範黑膠自動消失。
 *
 * ⚠ 這個檔案會匯入 crew.ts（server-only），只能在伺服器端使用；
 *   前端元件請由頁面把 staff 當 props 傳入，型別用 `import type`。
 */
export type Staff = {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  bio: string;
  songTitle: string;
  songArtist: string;
  audioUrl?: string;
  externalUrl?: string;
  /**
   * 綁定的 Spotify 曲目：直接貼 Spotify 的「分享 → 複製歌曲連結」
   * （https://open.spotify.com/track/xxxx?si=…）或單純的 track ID 皆可。
   * 用 spotifyTrackId() 取出 ID。
   */
  spotify?: string;
  storyTitle: string;
  storyContent: string;
  storyCover?: string;
  vinylCover?: string;
  /** 專輯名稱（選填）；印在黑膠圓標下半圈，沒填時改印歌手 */
  album?: string;
  /** 一句最打動你的歌詞 */
  lyric?: string;
  /** 沒填故事標題，storyTitle 是自動用歌名產生的 */
  storyTitleAuto?: boolean;
  /** 專輯封面網址：vinylCover，或建置時由 withCovers() 從 Spotify 取得 */
  cover?: string;
  accentColor: string;
  /** 合成環境音用的音階（Hz）；有 audioUrl 時不使用 */
  tones: number[];
  /** 對應 crew.ts 的成員姓名（示範黑膠沒有） */
  member?: string;
  /** 示範黑膠 */
  sample?: boolean;
  /** 故事還沒繳交，顯示的是預設文字 */
  storyPending?: boolean;
};

export { spotifyTrackId };

/** 真實繳交少於這個數量時，用示範黑膠補滿唱片櫃 */
const MIN_REAL = 5;

/** 沒有合成音階時，依配色輪流使用的預設音階 */
const TONES = [
  [196, 246.94, 293.66, 392],
  [174.61, 220, 261.63, 349.23],
  [146.83, 185, 220, 293.66],
  [164.81, 207.65, 246.94, 329.63],
  [130.81, 164.81, 196, 261.63],
];

const realStaff: Staff[] = echoSubmissions.map((sub, i) => {
  const c = crewMember(sub.member);
  if (!c) console.warn(`[echo-submissions] 找不到成員「${sub.member}」，請確認與 crew.ts 的姓名一致`);
  const pending = !sub.storyContent?.trim();
  return {
    id: sub.id,
    member: sub.member,
    name: sub.nickname ?? c?.nick ?? sub.member,
    role: c ? [c.team, c.role].filter(Boolean).join("・") : "工作人員",
    bio: sub.bio ?? "",
    songTitle: sub.songTitle,
    songArtist: sub.songArtist,
    spotify: sub.spotify,
    audioUrl: sub.audioUrl,
    externalUrl: sub.externalUrl,
    storyTitle: sub.storyTitle?.trim() || `〈${sub.songTitle}〉`,
    storyContent: pending ? "這張黑膠的故事還在寫，先聽聽這首歌。" : sub.storyContent!,
    storyPending: pending,
    storyCover: sub.storyCover,
    vinylCover: sub.vinylCover,
    album: sub.album,
    lyric: sub.lyric,
    storyTitleAuto: !sub.storyTitle?.trim(),
    accentColor: accentOf(sub, i),
    tones: TONES[i % TONES.length],
  };
});

const sampleStaff: Staff[] = [
  {
    id: "tide",
    name: "阿汐",
    role: "策展組",
    bio: "喜歡在片尾字幕跑完之後才起身的人。",
    songTitle: "回家的最後一班車",
    songArtist: "示範曲目",
    storyTitle: "月台上的便當",
    storyContent:
      "高三那年，我每個週日傍晚都要從家裡搭車回學校宿舍。媽媽總是在我出門前塞一個便當到我手上，鐵盒子用橡皮筋綁了兩圈，還是溫的。\n\n我那時候覺得很煩。車上吃便當很丟臉，味道會飄出去，同學會笑。所以我常常把它原封不動帶回宿舍，放到隔天才想起來。\n\n上大學之後，我第一次自己在異地過中秋。那天便利商店的微波食品都賣完了，我站在空空的冷藏櫃前面，突然很想念那個綁了兩圈橡皮筋的鐵盒。\n\n**原來有些東西不是味道，是有人在你離開之前，想多留你一下。**\n\n現在我回家，會主動問媽媽：「今天有便當嗎？」她會假裝嫌我麻煩，然後轉身進廚房。",
    accentColor: "#8CC4EC",
    tones: [196, 246.94, 293.66, 392],
  },
  {
    id: "bank",
    name: "小岸",
    role: "視覺設計組",
    bio: "把所有想不通的事都畫成藍色。",
    songTitle: "陽台上的收音機",
    songArtist: "示範曲目",
    storyTitle: "阿公的頻道",
    storyContent:
      "阿公的收音機永遠停在同一個頻道，放的是我聽不懂的台語老歌。小時候我只要一靠近想轉台，他就會用報紙輕輕敲我的手。\n\n後來我到外地念書，台語越講越不輪轉。過年回家，阿公問我話，我要想很久才答得出來，他就笑笑說：「無要緊，聽有就好。」\n\n阿公走的那年，我把收音機帶回租屋處。它還是停在那個頻道。\n\n我到現在還是聽不太懂那些歌詞，但我發現自己會跟著哼了。**語言會生疏，旋律不會。**它像水紋一樣，一圈一圈，從他的陽台傳到我的書桌。",
    accentColor: "#5A9FD4",
    tones: [174.61, 220, 261.63, 349.23],
  },
  {
    id: "drift",
    name: "漂漂",
    role: "活動組",
    bio: "國際生，來台灣第三年，最愛的中文是「隨便」。",
    songTitle: "第三個冬天",
    songArtist: "示範曲目",
    storyTitle: "說「隨便」的那天",
    storyContent:
      "剛來台灣的時候，同學問我午餐想吃什麼，我都會很認真地回答。後來我發現，大家其實都說「隨便」。\n\n我花了一年才學會「隨便」不是不在乎，而是「跟你一起吃什麼都可以」。\n\n有一天我跟室友說了「隨便」，她突然停下來看著我，說：「欸，你變成台灣人了耶。」\n\n我笑了，但回房間之後哭了一下。不是難過，是那種——原來我已經在這裡泛起一點點漣漪了的感覺。\n\n**家不一定是你出發的地方，也可以是有人聽得懂你說「隨便」的地方。**",
    accentColor: "#A78BFA",
    tones: [207.65, 261.63, 311.13, 415.3],
  },
  {
    id: "lamp",
    name: "燈燈",
    role: "放映技術組",
    bio: "相信每一道投影光束裡都住著灰塵和神明。",
    songTitle: "放映機還熱著",
    songArtist: "示範曲目",
    storyTitle: "和爸爸看的第一場電影",
    storyContent:
      "我爸不是一個會說話的人。小時候他帶我去看電影，全程沒講一句話，只在散場的時候問：「好看嗎？」\n\n我說好看。他點點頭，然後我們就騎車回家。\n\n長大後我才知道，那天他其實請了半天假。那部片他根本沒興趣，他只是在報紙上看到說「適合親子觀賞」。\n\n現在我負責架放映機。每次光束打出去的那一刻，我都會想到他坐在我旁邊、雙手放在膝蓋上的樣子。\n\n**有些人的愛是字幕，要等燈暗了才看得見。**",
    accentColor: "#F59E0B",
    tones: [146.83, 185, 220, 293.66],
  },
  {
    id: "moss",
    name: "青苔",
    role: "市集統籌",
    bio: "在台中長大，至今仍會在自己的學校迷路。",
    songTitle: "騎樓",
    songArtist: "示範曲目",
    storyTitle: "搬走的雜貨店",
    storyContent:
      "我家巷口以前有一間雜貨店，老闆娘記得每個小孩愛吃什麼。我是「橘子口味那個」。\n\n去年回去，雜貨店變成了夾娃娃機店。我站在門口很久，機台的音樂很吵，沒有人認得我。\n\n我才發現，我一直以為「家」是一個地址，其實它是一張由認得你的人織成的網。網破了一個洞，那個地方就少了一點點。\n\n所以我來做市集。**我想在兩天裡，織一張小小的、暫時的網**——讓來的人被記得一下，哪怕只是「喔，你是剛剛買花茶那個」。",
    accentColor: "#10B981",
    tones: [164.81, 207.65, 246.94, 329.63],
  },
  {
    id: "echo",
    name: "回聲",
    role: "公關組",
    bio: "講話很大聲，寫字很小聲。",
    songTitle: "深夜的語音訊息",
    songArtist: "示範曲目",
    storyTitle: "三分十二秒",
    storyContent:
      "我最好的朋友去了很遠的地方念書，我們之間隔著七個小時的時差。\n\n她習慣在睡前錄一段語音給我，內容通常很無聊：今天吃了什麼、哪個教授很機車、宿舍的暖氣又壞了。我會在早上通勤的時候聽。\n\n有一則我一直沒有刪。三分十二秒，她什麼都沒說，只是邊走路邊哼歌，背景有風聲和遠遠的鐘聲。\n\n最後她說：「沒事啦，只是想讓你聽一下這裡的聲音。」\n\n**友情大概就是這樣——有人願意把她所在的地方，分一點給你。**",
    accentColor: "#F472B6",
    tones: [233.08, 293.66, 349.23, 466.16],
  },
  {
    id: "salt",
    name: "海鹽",
    role: "場務組",
    bio: "來自海邊的小鎮，覺得台中的風沒有味道。",
    songTitle: "退潮以後",
    songArtist: "示範曲目",
    storyTitle: "沒有鹹味的風",
    storyContent:
      "我老家走路五分鐘就到海邊。小時候覺得海很無聊，每天都長得一樣。\n\n來台中念書的第一個月，我一直覺得哪裡怪怪的，後來才發現：這裡的風沒有味道。\n\n我開始在室友面前很用力地介紹我的家鄉，講到他們都煩了。我以前明明最想離開那裡。\n\n有一次颱風天，風從很遠的地方吹來，我在宿舍走廊聞到一點點鹹味。我站在那裡很久。\n\n**原來土地會偷偷住進你的鼻子裡，等你離開了，才提醒你它一直都在。**",
    accentColor: "#22D3EE",
    tones: [130.81, 164.81, 196, 261.63],
  },
  {
    id: "seed",
    name: "種子",
    role: "文案組",
    bio: "寫了很多開頭，還在學習怎麼寫結尾。",
    songTitle: "還沒寄出的明信片",
    songArtist: "示範曲目",
    storyTitle: "寫給十八歲",
    storyContent:
      "十八歲的我，在離家那天寫了一張明信片給自己，打算一年後寄出。上面只有一句話：「你找到了嗎？」\n\n我到現在都沒有寄。不是忘了，是每次拿出來，都覺得還答不出來。\n\n找到什麼呢？方向？歸屬？還是一個可以理直氣壯說「我是哪裡人」的答案？\n\n今年籌備電影節，讀到主題文字裡的那句——「歪扭地繪出一圈圈沒有終點的尋途」。我突然覺得，也許答不出來也沒關係。\n\n**也許尋找本身，就是我落腳的方式。**\n\n那張明信片我決定不寄了。我要把它貼在書桌前，讓那個問題繼續泛著漣漪。",
    accentColor: "#FDE68A",
    tones: [185, 233.08, 277.18, 369.99],
  },
];

export const staff: Staff[] = [
  ...realStaff,
  ...(realStaff.length < MIN_REAL ? sampleStaff.map((s) => ({ ...s, sample: true })) : []),
];

export const STAFF_IS_SAMPLE = staff.some((s) => s.sample);


/**
 * 補上專輯封面：有 vinylCover 用它，否則以 Spotify oEmbed 取得封面（換成 640px 版本）。
 * 在伺服器端（頁面）呼叫，結果快取一天；抓不到時 cover 留空，前端改用代表色生成的封面。
 */
export async function withCovers(list: Staff[]): Promise<Staff[]> {
  return Promise.all(
    list.map(async (s) => {
      if (s.vinylCover) return { ...s, cover: s.vinylCover };
      const id = spotifyTrackId(s);
      if (!id) return s;
      try {
        const r = await fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${id}`, {
          next: { revalidate: 86400 },
        });
        if (!r.ok) return s;
        const j = (await r.json()) as { thumbnail_url?: string };
        const url = j.thumbnail_url?.replace("ab67616d00001e02", "ab67616d0000b273");
        return url ? { ...s, cover: url } : s;
      } catch {
        return s;
      }
    }),
  );
}
