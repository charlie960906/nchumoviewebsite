import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { THEME, THEME_CHAR } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import JsonLd from "@/components/JsonLd";
import ThemesContent from "@/components/ThemesContent";
import UnderConstruction from "@/components/UnderConstruction";
import { THEMES_UNDER_CONSTRUCTION } from "@/lib/construction";

export const metadata: Metadata = pageMeta({
  title: "策展理念",
  description: `「${THEME}」策展理念：展區「泅 Siû」談親情與友情（傍、佮），展區「涯 Giâ」談家與土地認同（佗、佇），以水的固、液、氣三態串起從提問到抵達的敘事。`,
  path: "/themes",
});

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
      <ThemesContent />
    </>
  );
}
