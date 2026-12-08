import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { THEME } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import { getZone, zoneName, zonePath, zones } from "@/lib/zones";
import JsonLd from "@/components/JsonLd";
import ZoneDetail from "@/components/ZoneDetail";
import UnderConstruction from "@/components/UnderConstruction";
import { DEV_SUFFIX, THEMES_UNDER_CONSTRUCTION } from "@/lib/construction";

/**
 * 展區頁：/themes/siu（泅）、/themes/gia（涯）。
 * 施工期間另有 /themes/siu_dev、/themes/gia_dev：永遠顯示完整 Beta 版，給內部預覽用（noindex、canonical 指回正式網址）。
 */
type Props = { params: Promise<{ zone: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => zones.flatMap((z) => [{ zone: z.slug }, { zone: `${z.slug}${DEV_SUFFIX}` }]);

/** 拆出展區與是否為 Beta 預覽 */
const parse = (raw: string) => {
  const dev = raw.endsWith(DEV_SUFFIX);
  return { z: getZone(dev ? raw.slice(0, -DEV_SUFFIX.length) : raw), dev };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { z, dev } = parse((await params).zone);
  if (!z) return {};
  const title = `展區「${zoneName(z)}」｜${z.subtitle}${dev ? "（Beta 預覽）" : ""}`;
  const meta = pageMeta({ title, description: `「${THEME}」${z.summary}`, path: zonePath(z) });
  return dev ? { ...meta, robots: { index: false, follow: false } } : meta;
}

export default async function ZonePage({ params }: Props) {
  const { z, dev } = parse((await params).zone);
  if (!z) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "展區介紹", path: "/themes" },
          { name: zoneName(z), path: zonePath(z) },
        ])}
      />
      {THEMES_UNDER_CONSTRUCTION && !dev ? (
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
        <ZoneDetail z={z} preview={dev} />
      )}
    </>
  );
}
