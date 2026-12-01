/**
 * 摘要排版：
 * - 字串以「\n」指定換行（每段為一行），空字串行（「\n\n」）為段落間距。
 * - 每行再依「，。；：！？」切成片段，片段之間才允許斷行；
 *   視窗不夠寬時，會在逗號／句號後換行，而不是把詞拆開。
 */
const PHRASE_SPLIT = /(?<=[，。；：！？][」』）]?)(?![」』）])/;

function Phrases({ text }: { text: string }) {
  return (
    <>
      {text.split(PHRASE_SPLIT).map((p, i) => (
        // 單一片段比螢幕還寬時，balance 讓它平均拆成兩行，避免只剩一兩個字掉到下一行
        <span key={i} className="inline-block [text-wrap:balance]">
          {p}
        </span>
      ))}
    </>
  );
}

function Summary({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) =>
        line.trim() === "" ? (
          <span key={i} aria-hidden className="block h-3" />
        ) : (
          <span key={i} className="block">
            <Phrases text={line.trim()} />
          </span>
        ),
      )}
    </>
  );
}

/** 內頁共用頁首：單一 H1 + 可獨立回答「這是什麼」的摘要段落（AEO）。 */
export default function PageHero({
  eyebrow,
  title,
  summary,
  children,
  ticket,
}: {
  eyebrow: string;
  title: React.ReactNode;
  /** 傳入時取代標題區（內含自己的 H1），例如電影介紹頁的電影票 */
  ticket?: React.ReactNode;
  /** 字串可用「\n」指定換行位置；也可傳入自訂 ReactNode。 */
  summary?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    // 一般頁首（非全螢幕 Hero）：只有首頁使用滿版 Hero，內頁標題區依內容高度排版
    <section className="relative mb-10 overflow-hidden md:mb-14">
      <div className={`container-x relative w-full pb-2 pt-10 md:pt-14 ${ticket ? "text-center" : ""}`}>
        <p className="eyebrow reveal-now">{eyebrow}</p>
        {ticket ? (
          <div className="mt-6">{ticket}</div>
        ) : (
          <h1 className="reveal-now mt-3 font-serif text-[30px] font-black leading-tight tracking-wide md:text-[44px]" style={{ "--d": "60ms" } as React.CSSProperties}>
            {title}
          </h1>
        )}
        {summary && (
          <p
            className={`reveal-now mt-4 max-w-3xl text-[15px] leading-relaxed text-mist/90 sm:text-base md:text-[17px] ${ticket ? "mx-auto" : ""}`}
            style={{ "--d": "120ms" } as React.CSSProperties}
          >
            {typeof summary === "string" ? <Summary text={summary} /> : summary}
          </p>
        )}
        {children && (
          <div className={`reveal-now mt-6 flex max-w-sm flex-col gap-2.5 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-3 ${ticket ? "mx-auto justify-center" : ""}`} style={{ "--d": "180ms" } as React.CSSProperties}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
