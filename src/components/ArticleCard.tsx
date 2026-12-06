import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { type Article, articleDate, articlePath, articleReadMin } from "@/lib/articles";

/** 文章卡片：上方封面、下方文字，整張卡片連到站內文章頁 */
export default function ArticleCard({ article: a, style }: { article: Article; style?: React.CSSProperties }) {
  return (
    <article className="card card-hover reveal group relative flex h-full flex-col overflow-hidden" style={style}>
      {a.cover && (
        <div className="aspect-[16/10] overflow-hidden border-b border-white/10 bg-night-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={a.cover.src}
            alt=""
            loading="lazy"
            width={a.cover.w}
            height={a.cover.h}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className={`tag ${a.category === "電影分析" ? "tag-glow" : ""}`}>{a.category}</span>
          <time dateTime={a.date} className="font-mono text-xs tracking-[0.15em] text-dim">
            {articleDate(a)}
          </time>
        </div>
        {a.series && <p className="mt-4 font-serif text-sm tracking-[0.2em] text-glow">{a.series}</p>}
        <h3 className={`${a.series ? "mt-1.5" : "mt-4"} font-serif text-xl font-bold leading-snug`}>
          <Link
            href={articlePath(a)}
            className="after:absolute after:inset-0 after:rounded-[8px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-glow"
          >
            {a.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-mist/85">{a.excerpt}</p>
        <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
          <span className="inline-flex items-center gap-1 font-bold text-glow group-hover:underline">
            閱讀文章 <ArrowRight aria-hidden size={15} />
          </span>
          <span className="font-mono text-xs text-dim">{articleReadMin(a)} 分鐘</span>
        </span>
      </div>
    </article>
  );
}
