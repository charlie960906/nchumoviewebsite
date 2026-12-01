import { ogImage } from "@/lib/og";
import { drifts, quiz, type QuizResultKey } from "@/lib/content";

/**
 * 個人化分享卡片（1200×630），於建置時全部產生為靜態 PNG：
 * /og/drift-03.png、/og/quiz-fen.png
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...drifts.map((d) => `drift-${d.id}`),
    ...Object.keys(quiz.results).map((k) => `quiz-${k}`),
  ].map((n) => ({ name: `${n}.png` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const [kind, ...rest] = (await params).name.replace(/\.png$/, "").split("-");
  const id = rest.join("-");

  if (kind === "drift") {
    const d = drifts.find((x) => x.id === id);
    if (d) return ogImage({ kicker: `漂流詞幸運籤・第 ${d.id} 籤`, lines: d.text.split("\n"), footnote: d.source });
  }
  if (kind === "quiz" && id in quiz.results) {
    const r = quiz.results[id as QuizResultKey];
    return ogImage({ kicker: "你是《美國女孩》中的哪個角色？", lines: [`${r.name} ${r.en}`, r.tag], accent: r.color });
  }
  return new Response("Not found", { status: 404 });
}
