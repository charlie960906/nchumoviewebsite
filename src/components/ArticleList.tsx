"use client";

import { useState } from "react";
import { type ArticleCategory, articleCategories, articles } from "@/lib/articles";
import ArticleCard from "./ArticleCard";

/** /articles：依分類篩選的全部文章 */
export default function ArticleList() {
  const [cat, setCat] = useState<ArticleCategory | null>(null);
  const shown = cat ? articles.filter((a) => a.category === cat) : articles;
  const options: { value: ArticleCategory | null; label: string; count: number }[] = [
    { value: null, label: "全部", count: articles.length },
    ...articleCategories.map((c) => ({ value: c, label: c, count: articles.filter((a) => a.category === c).length })),
  ];

  return (
    <>
      <div role="group" aria-label="文章分類" className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.value === cat;
          return (
            <button
              key={o.label}
              type="button"
              aria-pressed={active}
              onClick={() => setCat(o.value)}
              className={`btn btn-sm ${active ? "btn-primary" : "btn-ghost"}`}
            >
              {o.label}
              <span className={`font-mono text-xs ${active ? "opacity-70" : "text-dim"}`}>{o.count}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((a, i) => (
          <li key={a.slug}>
            <ArticleCard article={a} style={{ "--d": `${Math.min(i, 5) * 60}ms` } as React.CSSProperties} />
          </li>
        ))}
      </ul>
    </>
  );
}
