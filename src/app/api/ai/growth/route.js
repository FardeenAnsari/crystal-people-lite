import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getEmployeeDashboard } from "@/lib/data";
import {
  classifyAiError,
  computeDimensionTrends,
  computeInputHash,
  runGrowthSummary,
} from "@/lib/gemini";

export async function GET(request) {
  const { session, status } = await requireRole("employee");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Employee access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const forceRefresh =
    searchParams.get("refresh") === "1" || searchParams.get("refresh") === "true";

  let data;
  try {
    data = await getEmployeeDashboard(session.id);
  } catch (err) {
    console.error("Growth data load failed:", err.message);
    return NextResponse.json(
      { error: "Could not load your review history." },
      { status: 500 }
    );
  }

  if (data.reviews.length === 0) {
    return NextResponse.json({
      empty: true,
      summary: "",
      strengths: [],
      nextMonthActions: [],
      cached: false,
    });
  }

  const stats = computeDimensionTrends(data.reviews);
  const inputHash = computeInputHash(data.reviews);
  const supabase = getSupabaseAdmin();

  if (!forceRefresh) {
    const { data: cached } = await supabase
      .from("ai_summaries")
      .select("input_hash, content, created_at")
      .eq("employee_id", session.id)
      .eq("kind", "growth")
      .maybeSingle();

    if (cached && cached.input_hash === inputHash && cached.content?.summary) {
      return NextResponse.json({
        empty: false,
        stats,
        summary: cached.content.summary,
        strengths: cached.content.strengths ?? [],
        nextMonthActions: cached.content.nextMonthActions ?? [],
        cached: true,
        generatedAt: cached.created_at,
      });
    }
  }

  try {
    const growth = await runGrowthSummary({
      employeeName: session.name,
      reviewsNewestFirst: data.reviews,
      stats,
    });

    const content = {
      summary: growth.summary ?? "",
      strengths: Array.isArray(growth.strengths) ? growth.strengths.slice(0, 3) : [],
      nextMonthActions: Array.isArray(growth.nextMonthActions)
        ? growth.nextMonthActions.slice(0, 3)
        : [],
      stats,
    };
    const nowIso = new Date().toISOString();

    await supabase.from("ai_summaries").upsert(
      {
        employee_id: session.id,
        kind: "growth",
        input_hash: inputHash,
        content,
        created_at: nowIso,
      },
      { onConflict: "employee_id,kind" }
    );

    return NextResponse.json({
      empty: false,
      ...content,
      cached: false,
      generatedAt: nowIso,
    });
  } catch (err) {
    console.error("Growth summary error:", err.status ?? "", err.message);
    const { httpStatus, message } = classifyAiError(err);
    return NextResponse.json(
      { error: message, retryable: true, stats },
      { status: httpStatus }
    );
  }
}
