import { NextResponse } from "next/server";
import {
  aiAsk,
  aiExam,
  aiSummary,
  buildContext,
  localExam,
  localSummary,
  type ChatMessage,
  type SummaryLength,
} from "@/lib/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

type Body = {
  action?: "summary" | "exam" | "ask";
  gradeId?: string;
  subjectId?: string;
  lessonIds?: string[];
  topic?: string;
  length?: SummaryLength;
  count?: number;
  difficulty?: string;
  messages?: ChatMessage[];
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const ctx = buildContext({
    gradeId: body.gradeId,
    subjectId: body.subjectId,
    lessonIds: Array.isArray(body.lessonIds) ? body.lessonIds.slice(0, 40) : [],
    topic: body.topic,
  });

  const hasScope = ctx.lessonTitles.length > 0 || ctx.topic.length > 1;

  try {
    if (body.action === "summary") {
      if (!hasScope) return NextResponse.json({ error: "اختر درسًا أو اكتب موضوعًا للتلخيص." }, { status: 400 });
      const length: SummaryLength = ["short", "medium", "detailed"].includes(body.length ?? "") ? (body.length as SummaryLength) : "medium";
      try {
        const text = await aiSummary(ctx, length);
        return NextResponse.json({ text, source: "ai" });
      } catch {
        return NextResponse.json({ text: localSummary(ctx), source: "local" });
      }
    }

    if (body.action === "exam") {
      if (!hasScope) return NextResponse.json({ error: "اختر درسًا أو اكتب موضوعًا للامتحان." }, { status: 400 });
      const count = Math.min(Math.max(Number(body.count) || 10, 4), 20);
      const difficulty = ["سهل", "متوسط", "صعب"].includes(body.difficulty ?? "") ? (body.difficulty as string) : "متوسط";
      try {
        const exam = await aiExam(ctx, count, difficulty);
        return NextResponse.json({ exam });
      } catch {
        return NextResponse.json({ exam: localExam(ctx, count) });
      }
    }

    if (body.action === "ask") {
      const msgs = (body.messages ?? [])
        .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })) as ChatMessage[];
      if (!msgs.length || msgs[msgs.length - 1].role !== "user") {
        return NextResponse.json({ error: "اكتب سؤالك أولًا." }, { status: 400 });
      }
      try {
        const text = await aiAsk(ctx, msgs);
        return NextResponse.json({ text });
      } catch {
        return NextResponse.json(
          { text: "تعذّر الوصول لخدمة الذكاء الاصطناعي الآن. حاول مرة أخرى بعد قليل، أو راجع الدرس في كتاب الوزارة." },
          { status: 200 },
        );
      }
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "حدث خطأ غير متوقع" }, { status: 500 });
  }
}
