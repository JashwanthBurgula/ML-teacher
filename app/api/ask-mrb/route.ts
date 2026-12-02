import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { getLessonBySlug } from "@/lib/content";
import {
  AskMrBRequestSchema,
  buildMrBSystemPrompt,
  buildOfflineMrBReply,
  buildUserPrompt,
} from "@/lib/mrbPrompt";
import { checkRateLimit } from "@/lib/rateLimit";

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "anonymous";
  }
  return request.headers.get("x-real-ip") ?? "local-learner";
}

function streamTextResponse(text: string): Response {
  const encoder = new TextEncoder();
  const words = text.split(/(\s+)/);
  const stream = new ReadableStream({
    async start(controller) {
      for (const chunk of words) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const clientKey = getClientKey(request);
  const rate = checkRateLimit(clientKey, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Mister B needs a quick breather! Please wait ${rate.retryAfterSeconds} seconds before asking again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = AskMrBRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid lesson and question." },
      { status: 400 }
    );
  }

  const { moduleId, lessonId, question, mode, currentStepText } = parsed.data;
  const lesson = getLessonBySlug(moduleId, lessonId);
  if (!lesson) {
    return NextResponse.json(
      { error: "Lesson not found." },
      { status: 404 }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return streamTextResponse(
      buildOfflineMrBReply(lesson, mode, currentStepText)
    );
  }

  try {
    const client = new Anthropic({ apiKey });
    const systemPrompt = buildMrBSystemPrompt(lesson, mode);
    const userPrompt = buildUserPrompt(question, mode, currentStepText);
    const maxTokens = mode === "go-deeper" ? 450 : 280;

    const anthropicStream = client.messages.stream({
      model: "claude-3-5-haiku-latest",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of anthropicStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch {
          const fallback = buildOfflineMrBReply(lesson, mode, currentStepText);
          controller.enqueue(encoder.encode(`\n\n${fallback}`));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return streamTextResponse(
      buildOfflineMrBReply(lesson, mode, currentStepText)
    );
  }
}
