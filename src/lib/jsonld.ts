import { abs, site } from "./site";
import { THEME } from "./theme";
import { faqs } from "./content";
import { iso, sessions, type Session } from "./schedule";
import { programHref, type Program } from "./programs";

const place = {
  "@type": "Place",
  name: site.venue.name,
  address: {
    "@type": "PostalAddress",
    streetAddress: "興大路 145 號",
    addressLocality: site.venue.locality,
    addressRegion: site.venue.region,
    postalCode: site.venue.postalCode,
    addressCountry: site.venue.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: site.venue.lat, longitude: site.venue.lng },
};

const OIA_ID = abs("/#organizer");
const IO_ID = abs("/#intuitive-observer");

const organizer = {
  "@type": "Organization",
  "@id": OIA_ID,
  name: site.organizers[0].name,
  url: site.organizers[0].url,
};

/** 策劃執行團隊：官方社群帳號放在這裡，讓搜尋／AI 能把 IG、Threads 與本站連成同一個實體 */
const producer = {
  "@type": "Organization",
  "@id": IO_ID,
  name: site.organizers[1].name,
  alternateName: site.organizers[1].nameEn,
  logo: abs(site.organizers[1].logo),
  sameAs: [site.contact.instagram, site.contact.threads].filter(Boolean),
};

const offer = {
  "@type": "Offer",
  price: "0",
  priceCurrency: "TWD",
  availability: "https://schema.org/InStock",
  url: site.luma.url,
  validFrom: "2026-11-13T00:00:00+08:00",
};

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": OIA_ID,
  name: site.organizers[0].name,
  alternateName: site.organizers[0].nameEn,
  url: site.organizers[0].url,
  logo: abs(site.organizers[0].logo),
  parentOrganization: { "@type": "CollegeOrUniversity", name: site.venue.name, url: "https://www.nchu.edu.tw/" },
};

export const producerLd = { "@context": "https://schema.org", ...producer };

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": abs("/#website"),
  name: site.fullName,
  // 使用者常用的搜尋說法也列為別名，讓 Google 把它們都對應到本站首頁
  alternateName: [site.shortName, "中興電影節", THEME, site.nameEn],
  description: site.description,
  url: abs("/"),
  inLanguage: "zh-Hant-TW",
  publisher: { "@id": OIA_ID },
  about: { "@id": abs("/#festival") },
};

export function sessionLd(s: Session) {
  return {
    "@type": "Event",
    name: s.title,
    startDate: iso(s.day, s.start),
    endDate: iso(s.day, s.end),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: place,
    ...(s.tentative ? { description: "場次內容與時間待定，請以官網最新公告為準。" } : {}),
  };
}

export const festivalLd = {
  "@context": "https://schema.org",
  "@type": "Festival",
  "@id": abs("/#festival"),
  name: site.fullName,
  alternateName: [site.shortName, "中興電影節", "中興星光電影節", THEME, site.nameEn],
  description: site.description,
  startDate: site.start,
  endDate: site.end,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  inLanguage: "zh-Hant-TW",
  url: abs("/"),
  image: [abs("/opengraph-image")],
  location: place,
  organizer: [organizer, producer],
  offers: offer,
  keywords: site.keywords.join(", "),
  sameAs: [site.luma.url],
  // 待定場次（電影演講會）確定前不列入子活動，避免搜尋引擎引用未定資訊
  subEvent: sessions.filter((s) => !s.tentative && s.category !== "closing").map(sessionLd),
};

export const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export function programLd(p: Program) {
  const ss = sessions.filter((s) => p.sessionIds.includes(s.id));
  if (!ss.length || p.tentative) {
    return {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: p.title,
      description: p.summary,
      url: abs(programHref(p.slug)),
      isPartOf: { "@id": abs("/#festival") },
    };
  }
  const events = ss.map((s) => ({
    "@context": "https://schema.org",
    "@type": p.kind === "film" ? "ScreeningEvent" : "Event",
    name: p.kind === "film" ? `《${p.title}》星空放映` : p.title,
    description: p.summary,
    startDate: iso(s.day, s.start),
    endDate: iso(s.day, s.end),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    url: abs(programHref(p.slug)),
    image: [abs("/opengraph-image")],
    location: place,
    organizer,
    offers: offer,
    superEvent: { "@id": abs("/#festival") },
    ...(p.kind === "film"
      ? {
          workPresented: {
            "@type": "Movie",
            name: p.title,
            alternateName: p.titleEn,
            director: { "@type": "Person", name: p.facts.find((f) => f.label === "導演")?.value },
          },
        }
      : {}),
  }));
  return events.length === 1 ? events[0] : events;
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    // 根節點用品牌名，搜尋結果的麵包屑會顯示「中興星空電影節 › 子頁」，讓子頁明確隸屬首頁
    itemListElement: [{ name: site.shortName, path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}
