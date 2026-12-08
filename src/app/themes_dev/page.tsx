import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { THEME } from "@/lib/theme";
import ThemesContent from "@/components/ThemesContent";

/**
 * 策展理念 Beta 預覽：/themes_dev。
 * /themes 施工中期間，這裡永遠顯示完整內容；不收錄（noindex）、canonical 指回 /themes、不進 sitemap。
 */
export const metadata: Metadata = {
  ...pageMeta({
    title: "策展理念（Beta 預覽）",
    description: `「${THEME}」策展理念 Beta 預覽。`,
    path: "/themes_dev",
    canonical: "/themes",
  }),
  robots: { index: false, follow: false },
};

export default function ThemesDevPage() {
  return <ThemesContent preview />;
}
