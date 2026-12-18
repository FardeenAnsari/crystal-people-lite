import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { classifyAiError, runReviewCopilot } from "@/lib/gemini";

const copilotInputSchema = z.object({
  employeeName: z.string().trim().max(120).optional(),
  scores: z.object({
    output_quality: z.number().int().min(1).max(5),
    attendance: z.number().int().min(1).max(5),
    teamwork: z.number().int().min(1).max(5),
  }),
  notes: z
    .string()
    .trim()
    .min(5, "Write a short rough note first so AI has something to improve.")
    .max(2000, "Keep notes under 2,000 characters."),
});

export async function POST(request) {
  const { status } = await requireRole("manager");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Manager access required." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = copilotInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your review notes and scores." },
      { status: 400 }
    );
  }

  try {
    const result = await runReviewCopilot(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Review Copilot error:", err.status ?? "", err.message);
    const { httpStatus, message } = classifyAiError(err);
    return NextResponse.json({ error: message, retryable: true }, { status: httpStatus });
  }
}
