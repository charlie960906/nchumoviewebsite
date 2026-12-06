import Link from "next/link";
import { BookOpen } from "lucide-react";
import { type Article, articleDateLong, articlePath, articleReadMin } from "@/lib/articles";

/** 首頁「最新文章」：單篇橫式卡片（手機改為上圖下文），整張卡片連到站內文章頁 */
export default function FeaturedArticle({ article: a }: { article: Article }) {
  return (
    <article className="card card-hover reveal group relative grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,240px)_1fr] md:items-center md:gap-10 md:p-10 lg:grid-cols-[minmax(0,300px)_1fr]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-night-3 ring-1 ring-white/10 max-md:max-w-[320px]">
        {a.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.cover.src}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          // 沒有封面時：水紋占位
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(90,159,212,.28),rgba(0,18,24,0)_100%)]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2">
                <span
                  className="block h-full w-full animate-ripple-out rounded-full border border-glow/40"
                  style={{ animationDelay: `${i * 1.4}s`, animationDuration: "4.2s" }}
                />
              </span>
            ))}
            <span className="absolute inset-0 grid place-items-center font-serif text-2xl font-bold tracking-[0.3em] text-moon/80">
              {a.series ?? a.category}
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <span className="inline-flex items-center gap-2 rounded-full bg-glow/10 px-3.5 py-1.5 text-sm font-bold text-glow ring-1 ring-glow/25">
          <span aria-hidden className="h-2 w-2 rounded-full bg-glow" />
          最新文章
        </span>
        <h3 className="mt-4 font-serif text-[26px] font-black leading-snug md:text-[34px]">
          <Link
            href={articlePath(a)}
            className="underline decoration-moon/40 decoration-2 underline-offset-[6px] transition-colors after:absolute after:inset-0 after:rounded-[8px] group-hover:decoration-glow focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-glow"
          >
            {a.title}
          </Link>
        </h3>
        <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-mist/85 md:text-[17px]">{a.excerpt}</p>
        <p className="mt-5">
          <span className="inline-block rounded-md bg-white/[0.07] px-2.5 py-1 text-sm font-bold text-moon">#{a.category}</span>
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-sm text-dim">
          <time dateTime={a.date}>{articleDateLong(a)}</time>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen aria-hidden size={15} className="text-glow" />
            {articleReadMin(a)} 分鐘閱讀
          </span>
        </p>
      </div>
    </article>
  );
}
