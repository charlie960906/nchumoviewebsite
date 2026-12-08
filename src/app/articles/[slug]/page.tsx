import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { abs, site } from "@/lib/site";
import { breadcrumbLd } from "@/lib/jsonld";
import {
  articleBlocks,
  articleDateLong,
  articleInline,
  articlePath,
  articleReadMin,
  articles,
  getArticle,
} from "@/lib/articles";
import JsonLd from "@/components/JsonLd";
import ArticleShare from "@/components/ArticleShare";
import { ArticleTocMobile, ArticleTocSidebar, type TocItem } from "@/components/ArticleToc";

type Props = { params: Promise<{ slug: string }> };

/** 段落／圖說裡的 [文字](網址) 轉成外部連結 */
function Inline({ text }: { text: string }) {
  return articleInline(text).map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <a key={i} href={part.href} target="_blank" rel="noopener" className="break-all text-glow underline-offset-4 hover:underline">
        {part.text}
      </a>
    ),
  );
}

export const dynamicParams = false;
export const generateStaticParams = () => articles.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return pageMeta({
    title: a.title,
    description: a.excerpt,
    path: articlePath(a),
    type: "article",
    images: a.cover ? [{ url: a.cover.src, width: a.cover.w, height: a.cover.h, alt: a.title }] : undefined,
  });
}

/**
 * 文章內頁（排版參考 HYJBLOG 文章頁）：
 * 頁首左文右圖（標題 → 日期／閱讀時間／#分類 → 簡介；手機照片置頂），下方內文＋右欄 sticky 目錄卡；
 * 手機改為黏在頁首下方、可展開的目錄列。文末是分享列。
 */
export default async function ArticlePage({ params }: Props) {
  const a = getArticle((await params).slug);
  if (!a) notFound();

  const blocks = articleBlocks(a);
  // 小標依序編號當錨點（#sec-1…），目錄與內文共用
  let n = 0;
  const numbered = blocks.map((b) => (b.type === "h" ? { ...b, id: `sec-${++n}` } : b));
  const toc: TocItem[] = numbered.flatMap((b) => (b.type === "h" && "id" in b ? [{ id: b.id, title: b.text }] : []));

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: `${a.date}T00:00:00+08:00`,
    inLanguage: "zh-Hant-TW",
    mainEntityOfPage: abs(articlePath(a)),
    ...(a.cover ? { image: abs(a.cover.src) } : {}),
    author: { "@type": "Organization", name: site.producer.name },
    publisher: { "@type": "Organization", name: site.producer.name, logo: { "@type": "ImageObject", url: abs(site.producer.logo) } },
  };

  return (
    <>
      <JsonLd
        data={[
          articleLd,
          breadcrumbLd([
            { name: "文章專欄", path: "/articles" },
            { name: a.title, path: articlePath(a) },
          ]),
        ]}
      />

      <article className="container-x pt-8 md:pt-12">
        <Link href="/articles" className="reveal-now -my-2 inline-flex items-center gap-1.5 py-2 text-sm font-bold text-glow hover:underline">
          <ArrowLeft aria-hidden size={15} /> 文章專欄
        </Link>

        {/* 頁首：桌機左文右圖；手機照片在最上面，再接標題、資訊列、簡介 */}
        <header className="mt-6 grid items-center gap-8 border-b border-white/10 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
          {a.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={a.cover.src}
              alt=""
              width={a.cover.w}
              height={a.cover.h}
              className="reveal-now mx-auto h-auto w-full max-w-[340px] rounded-xl ring-1 ring-white/10 sm:max-w-[400px] lg:order-2 lg:max-w-none"
            />
          )}
          <div className="min-w-0 lg:order-1">
            {a.series && <p className="reveal-now font-serif text-sm tracking-[0.25em] text-glow">{a.series}</p>}
            <h1
              className={`reveal-now ${a.series ? "mt-2" : ""} font-serif text-[30px] font-black leading-tight tracking-wide sm:text-4xl md:text-[46px]`}
              style={{ "--d": "60ms" } as React.CSSProperties}
            >
              {a.title}
            </h1>
            <div
              className="reveal-now mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
              style={{ "--d": "110ms" } as React.CSSProperties}
            >
              <time dateTime={a.date} className="font-mono text-dim">
                {articleDateLong(a)}
              </time>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-dim">
                <BookOpen aria-hidden size={14} className="text-glow" />
                {articleReadMin(a)} 分鐘閱讀
              </span>
              <Link
                href="/articles"
                className="rounded-md bg-white/[0.07] px-2.5 py-1 text-xs font-bold text-moon hover:bg-glow/15 hover:text-glow"
              >
                #{a.category}
              </Link>
            </div>
            <p
              className="reveal-now mt-6 text-[17px] leading-relaxed text-mist/80 md:text-lg"
              style={{ "--d": "160ms" } as React.CSSProperties}
            >
              {a.excerpt}
            </p>
          </div>
        </header>

        {/* 內文＋目錄（桌機右側 sticky，手機黏在頁首下方） */}
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {/* 直接放在內文欄底下，sticky 才能跟著整篇文章黏住 */}
            <ArticleTocMobile items={toc} />

            <div className="mt-10 max-w-[44rem] text-[16px] leading-[2] text-mist/90 md:text-[17px]">
              {numbered.map((b, k) =>
                b.type === "h" ? (
                  <h2
                    key={k}
                    id={"id" in b ? b.id : undefined}
                    className="mb-4 mt-12 scroll-mt-28 font-serif text-[22px] font-bold leading-snug text-moon md:text-2xl"
                  >
                    {b.text}
                  </h2>
                ) : b.type === "img" ? (
                  <figure key={k} className="mt-6 first:mt-0 [h2+&]:mt-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.src}
                      alt={b.alt}
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full max-w-[460px] rounded-xl ring-1 ring-white/10"
                    />
                    {b.caption && (
                      <figcaption className="mt-2 text-xs leading-relaxed text-dim">
                        <Inline text={b.caption} />
                      </figcaption>
                    )}
                  </figure>
                ) : (
                  <p key={k} className="mt-5 first:mt-0 [h2+&]:mt-0">
                    {b.lines.map((line, j) => (
                      <span key={j}>
                        {j > 0 && <br />}
                        <Inline text={line} />
                      </span>
                    ))}
                  </p>
                ),
              )}
            </div>

            <footer className="mt-14 grid gap-5 border-t border-white/10 pt-8">
              <ArticleShare title={a.title} url={abs(articlePath(a))} />
              <p className="text-sm text-dim">
                文／{site.producer.name}　本文同步刊登於{" "}
                <a href={site.contact.instagram} target="_blank" rel="noopener" className="text-glow hover:underline">
                  Instagram
                </a>
                。
              </p>
            </footer>
          </div>

          <aside className="hidden self-stretch pt-10 lg:block">
            <ArticleTocSidebar items={toc} />
          </aside>
        </div>
      </article>
    </>
  );
}
