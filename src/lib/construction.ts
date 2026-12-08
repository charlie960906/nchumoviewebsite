/**
 * 展區介紹三頁（/themes、/themes/siu、/themes/gia）是否顯示「施工中」畫面。
 * 施工期間可用 /themes/siu_dev、/themes/gia_dev 預覽完整 Beta 版（不收錄、不進 sitemap）。
 * 改成 false 就恢復完整內容；原本的頁面內容都還在程式裡，沒有刪掉。
 */
export const THEMES_UNDER_CONSTRUCTION = true;

/** 展區 Beta 預覽網址的後綴：/themes/siu_dev */
export const DEV_SUFFIX = "_dev";

/** 策展理念 Beta 預覽網址 */
export const THEMES_DEV_PATH = "/themes_dev";

/** Beta 預覽頁裡的站內連結改連到預覽版：/themes → /themes_dev、/themes/siu#png → /themes/siu_dev#png */
export function previewHref(href: string) {
  const m = href.match(/^\/themes(?:\/([a-z]+))?([#?].*)?$/);
  if (!m) return href;
  const [, zone, rest = ""] = m;
  return (zone ? `/themes/${zone}${DEV_SUFFIX}` : THEMES_DEV_PATH) + rest;
}
