import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { THEME } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import { getZone, zoneName, zonePath, zones } from "@/lib/zones";
import JsonLd from "@/components/JsonLd";
import ZoneDetail from "@/components/ZoneDetail";
import UnderConstruction from "@/components/UnderConstruction";
import { THEMES_UNDER_CONSTRUCTION } from "@/lib/construction";

/** 展區頁：/themes/siu（泅）、/themes/gia（涯） */
type Props = { params: Promise<{ zone: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => zones.map((z) => ({ zone: z.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const z = getZone((await params).zone);
  if (!z) return {};
  const title = `展區「${zoneName(z)}」｜${z.subtitle}`;
  return pageMeta({ title, description: `「${THEME}」${z.summary}`, path: zonePath(z) });
}

export default async function ZonePage({ params }: Props) {
  const z = getZone((await params).zone);
  if (!z) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "展區介紹", path: "/themes" },
          { name: zoneName(z), path: zonePath(z) },
        ])}
      />
      {THEMES_UNDER_CONSTRUCTION ? (
        <UnderConstruction
          char={z.char}
          accent={z.color}
          eyebrow={`Zone · ${z.roman}`}
          title={`展區「${zoneName(z)}」`}
          subtitle={z.subtitle}
          path={`themes\\${z.slug}`}
          building={`「${z.rooms[0].char}」與「${z.rooms[1].char}」兩個空間`}
          summary={z.summary}
          links={[
            { href: "/themes", label: "策展理念", back: true },
            ...zones.filter((x) => x.slug !== z.slug).map((x) => ({ href: zonePath(x), label: `看看展區「${zoneName(x)}」` })),
          ]}
        />
      ) : (
        <ZoneDetail z={z} />
      )}
    </>
  );
}
