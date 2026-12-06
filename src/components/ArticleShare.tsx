"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

/** 文末分享列：複製連結、Facebook、LINE，裝置支援時多一顆系統分享 */
export default function ArticleShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  // 伺服器端沒有 navigator，掛載後才判斷，避免 hydration 不一致
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  const u = encodeURIComponent(url);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* 剪貼簿被擋時不處理 */
    }
  };

  const pill = "btn btn-ghost btn-sm";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-sm text-dim">分享：</span>
      <button type="button" onClick={copy} className={pill} aria-live="polite">
        {copied ? <Check aria-hidden size={15} /> : <Link2 aria-hidden size={15} />}
        {copied ? "已複製連結" : "複製連結"}
      </button>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener" className={pill}>
        Facebook
      </a>
      <a href={`https://social-plugins.line.me/lineit/share?url=${u}`} target="_blank" rel="noopener" className={pill}>
        LINE
      </a>
      {canShare && (
        <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className={pill}>
          <Share2 aria-hidden size={15} /> 更多
        </button>
      )}
    </div>
  );
}
