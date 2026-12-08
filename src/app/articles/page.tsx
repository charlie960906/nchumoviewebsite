import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { THEME } from "@/lib/theme";
import { breadcrumbLd } from "@/lib/jsonld";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import ArticleGrid from "@/components/ArticleGrid";

export const metadata: Metadata = pageMeta({
  title: "文章專欄｜電影分析與策展論述",
  description: `${site.fullName}的文章專欄：電影分析、主視覺與「${THEME}」策展論述。`,
  path: "/articles",
});

export default function ArticlesPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "文章專欄", path: "/articles" }])]} />
      <PageHero
        eyebrow="Articles"
        title="文章專欄"
        summary={`從電影裡的水怎麼拍，到「${THEME}」的策展與主視覺論述。\n由興意點團隊撰寫，同步刊登於 Instagram。\n點一下閱讀全文，長按可以放大預覽。`}
      >
        <a href={site.contact.instagram} target="_blank" rel="noopener" className="btn btn-primary">
          追蹤 Instagram <ArrowUpRight aria-hidden size={16} />
        </a>
      </PageHero>

      {/* 參考 Instagram 個人頁：三欄緊貼的直式格子 */}
      <section aria-label="文章列表" className="container-x">
        <ArticleGrid />
      </section>
    </>
  );
}
