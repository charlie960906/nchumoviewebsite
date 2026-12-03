/**
 * 兩大展區「泅」「涯」的單一資料來源：
 * 策展理念（/themes）與各展區獨立頁（/themes/siu、/themes/gia）共用。
 */

export type ZoneRoom = {
  id: string;
  char: string;
  roman: string;
  phase: "探索" | "抵達";
  desc: string;
  action: { label: string; href: string };
};

export type Zone = {
  slug: "siu" | "gia";
  char: string;
  roman: string;
  subtitle: string;
  color: string;
  intro: string;
  /** 獨立頁頁首摘要：要能單獨回答「這個展區是什麼」 */
  summary: string;
  rooms: readonly [ZoneRoom, ZoneRoom];
};

export const zones: readonly Zone[] = [
  {
    slug: "siu",
    char: "泅",
    roman: "Siû",
    subtitle: "親情與友情",
    color: "#8CC4EC",
    intro: "「泅」是游泳。在關係的水裡，我們都還在學怎麼換氣——有時被推著走，有時用力划向某個人。關係像水氣，看不見，卻滲進每一次呼吸。",
    summary:
      "展區「泅 Siû」談親情與友情，對應水的「氣」態。「泅」是台語的游泳——在關係的水裡，我們都還在學怎麼換氣。展區分為「傍？」與「佮～」兩個空間：水滴隨河流動、彼此碰撞依傍，最後在出海口離散又結合，走到能說出「我佮你」的那一刻。",
    rooms: [
      {
        id: "png",
        char: "傍",
        roman: "pn̄g",
        phase: "探索",
        desc: "傍？——人群（水滴）流動的過程。河會流，水滴也跟著移動，彼此碰撞、推擠，有時相互依傍，有時又被沖散。背負著理想與期待，在人與人的拉扯裡找尋自己的定位：我能倚靠誰？又被誰倚靠？",
        action: { label: "心理測驗：你是電影中的誰？", href: "/interactive/quiz" },
      },
      {
        id: "kah",
        char: "佮",
        roman: "kah",
        phase: "抵達",
        desc: "佮～——匯聚、離開、結合。河流奔向出海口，有的水滴流向遠方，有的留了下來，就像人與人之間的離合。「佮」是「和、與」，是終於能說出「我佮你」的時刻；它的標點是「～」，不是結算，而是另一個開始。",
        action: { label: "貼標籤小遊戲：生成關係名片", href: "/interactive/labels" },
      },
    ],
  },
  {
    slug: "gia",
    char: "涯",
    roman: "Giâ",
    subtitle: "家與土地認同",
    color: "#10B981",
    intro: "「涯」是水的邊界，也是天涯。水落到土地上，被承接、停住、慢慢凝聚；人也是在一片土地上，才開始有了形狀。",
    summary:
      "展區「涯 Giâ」談家與土地認同，對應水的「固」態。「涯」是水的邊界，也是天涯。展區分為「佗？」與「佇。」兩個空間：一滴水落到土地上，問「我佇佗位？」；水滴聚成河、長出歸屬，問號落成句點——我在這裡。",
    rooms: [
      {
        id: "to",
        char: "佗",
        roman: "tó",
        phase: "探索",
        desc: "佗？——水滴落到土地上。就像人來到這個世界，落地的那一刻，心裡最先浮出的是一句：「我佇佗位？」我身在何方，從哪裡來，又該往哪裡去？在這裡開始找尋自己與土地的連結。",
        action: { label: "地圖探索：從場地地圖開始走", href: "/guide#map" },
      },
      {
        id: "ti",
        char: "佇",
        roman: "tī",
        phase: "抵達",
        desc: "佇。——水滴聚成河，形成歸屬感。水滴與土地相遇、與彼此相連，匯聚成一條河；人和土地、和一群人產生連結，便長出歸屬。從「佗？」到「佇。」，問號落成了句點：我在這裡。",
        action: { label: "互動小遊戲：拼湊家的符號", href: "/interactive/home" },
      },
    ],
  },
];

export const getZone = (slug: string) => zones.find((z) => z.slug === slug);
export const zonePath = (z: Pick<Zone, "slug">) => `/themes/${z.slug}`;
export const zoneName = (z: Pick<Zone, "char" | "roman">) => `${z.char} ${z.roman}`;
