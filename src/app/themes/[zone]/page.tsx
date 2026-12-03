import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { THEME } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import { getZone, zoneName, zonePath, zones } from "@/lib/zones";
import JsonLd from "@/components/JsonLd";
import ZoneDetail from "@/components/ZoneDetail";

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
      <ZoneDetail z={z} />
    </>
  );
}
