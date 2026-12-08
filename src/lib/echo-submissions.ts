/**
 * 波紋的音像（Echoes of Home）— 工作人員繳交的黑膠資料庫。
 *
 * 一位成員一筆，用 member（crew.ts 裡的姓名，一字不差）連動團隊名單：
 * - 黑膠上顯示的名字：nickname → crew 的 nick → 姓名。
 * - 組別：crew 的組別（含兼任）自動帶入，不用重填。
 * - /team 點開該成員時，最下方會自動出現他的黑膠。
 *
 * 繳交表對應：
 *   成員姓名 → member　　網址代號 → id（英數小寫與連字號，之後不要改，分享連結是 /interactive/echoes?r={id}）
 *   署名／暱稱 → nickname（選填，黑膠上顯示這個名字）　一句話介紹 → bio（選填）
 *   歌曲名稱 → songTitle　歌手 → songArtist　專輯名稱 → album（選填，印在黑膠圓標下半圈）
 *   Spotify 連結 → spotify（直接貼分享連結；專輯封面會自動從 Spotify 取得）
 *   一句最打動你的歌詞 → lyric（選填，播放器裡放大成引言）
 *   故事標題 → storyTitle（選填）　故事／推薦的話 → storyContent（空行分段、**粗體**；還沒寫可先留空）
 *   代表色 → accentColor（選填）　封面圖 → vinylCover（選填，放 /public/vinyl/；填了就不用 Spotify 的封面）
 *
 * 這個檔案不含 email，前端可以安全匯入。
 */
export type EchoSubmission = {
  member: string;
  id: string;
  nickname?: string;
  bio?: string;
  songTitle: string;
  songArtist: string;
  album?: string;
  /** 一句最打動你的歌詞 */
  lyric?: string;
  spotify?: string;
  audioUrl?: string;
  externalUrl?: string;
  storyTitle?: string;
  storyContent?: string;
  storyCover?: string;
  vinylCover?: string;
  accentColor?: string;
};

export const echoSubmissions: EchoSubmission[] = [
  {
    member: "黃宥鈞",
    id: "hyj",
    songTitle: "安九",
    songArtist: "老王樂隊",
    spotify: "https://open.spotify.com/track/0wRgHtaLt0CbQMt78EBALr",
  },
  {
    member: "李宜潔",
    id: "yijie",
    nickname: "J",
    songTitle: "One In A Million",
    songArtist: "TWICE",
    spotify: "https://open.spotify.com/track/6Nqp4bYrZgdVnAmWc9Ek39",
    lyric: "You gotta know that you one in a million",
    storyContent:
      "我推薦的歌曲是 TWICE 的 One in a million，雖然不是最新的歌，但如果最近有遇到困難或壓力很大，覺得自己什麼事都做不好，心情低落的話，這首歌的歌詞和旋律能讓人重拾信心，恢復動力繼續努力。",
  },
  {
    member: "謝宜倫",
    id: "yilun",
    nickname: "ㄒ一ㄌ",
    songTitle: "滯留鋒",
    songArtist: "Bestards",
    spotify: "https://open.spotify.com/track/4lMNnQmrG15MzxbFXECbCy",
    lyric: "生命總要人一再地練習，練習勇敢、練習把疼痛忘記。",
    storyContent:
      "知道走路為什麼要向前看嗎？因為一直回頭容易撞到電線桿。但有些回憶像一場下不停的滯留鋒，讓人忍不住在雨裡回頭張望。不過，雨總會停，天總會晴。等到彩虹爬上天空，請頭也不回地向前走吧，你會看見屬於自己的天地。",
  },
];

/** 沒填代表色時依繳交順序輪流配色 */
const PALETTE = ["#8CC4EC", "#5A9FD4", "#A78BFA", "#F59E0B", "#10B981", "#F472B6", "#22D3EE", "#FDE68A", "#FB7185", "#93C5FD"];
export const accentOf = (sub: EchoSubmission, i: number) => sub.accentColor ?? PALETTE[i % PALETTE.length];

/** 依成員姓名找繳交資料（含索引，用來決定預設配色） */
export function findSubmission(member: string) {
  const i = echoSubmissions.findIndex((s) => s.member === member);
  return i < 0 ? undefined : { sub: echoSubmissions[i], index: i };
}

/** 從 Spotify 連結、spotify:track:URI 或純 ID 取出 22 碼 track ID；無效時回傳 null */
export function spotifyTrackId(s: { spotify?: string }): string | null {
  const v = s.spotify?.trim();
  if (!v) return null;
  const m = v.match(/(?:track[/:])([A-Za-z0-9]{22})/) ?? v.match(/^([A-Za-z0-9]{22})$/);
  return m ? m[1] : null;
}
