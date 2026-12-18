import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getEmployeeWithReviews } from "@/lib/data";
import {
  classifyAiError,
  computeDimensionTrends,
  computeInputHash,
  runPreReviewBrief,
} from "@/lib/gemini";

const querySchema = z.object({
  employeeId: z.string().uuid("Invalid employee ID."),
  refresh: z.string().optional(),
});

export async function GET(request) {
  const { status } = await requireRole("manager");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Manager access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    employeeId: searchParams.get("employeeId") ?? "",
    refresh: searchParams.get("refresh") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid employee ID." }, { status: 400 });
  }

  const { employeeId, refresh } = parsed.data;
  const forceRefresh = refresh === "1" || refresh === "true";

  let data;
  try {
    data = await getEmployeeWithReviews(employeeId);
  } catch (err) {
    console.error("Brief data load failed:", err.message);
    return NextResponse.json(
      { error: "Could not load employee review history." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  if (data.reviews.length === 0) {
    return NextResponse.json({
      empty: true,
      stats: null,
      lines: [],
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
      .eq("employee_id", employeeId)
      .eq("kind", "brief")
      .maybeSingle();

    if (cached && cached.input_hash === inputHash && Array.isArray(cached.content?.lines)) {
      return NextResponse.json({
        empty: false,
        stats,
        lines: cached.content.lines,
        cached: true,
        generatedAt: cached.created_at,
      });
    }
  }

  try {
    const brief = await runPreReviewBrief({
      employeeName: data.employee.name,
      reviewsNewestFirst: data.reviews,
      stats,
    });

    const lines = Array.isArray(brief.lines) ? brief.lines.slice(0, 4) : [];
    const nowIso = new Date().toISOString();

    await supabase.from("ai_summaries").upsert(
      {
        employee_id: employeeId,
        kind: "brief",
        input_hash: inputHash,
        content: { lines, stats },
        created_at: nowIso,
      },
      { onConflict: "employee_id,kind" }
    );

    return NextResponse.json({
      empty: false,
      stats,
      lines,
      cached: false,
      generatedAt: nowIso,
    });
  } catch (err) {
    console.error("Pre-review brief error:", err.status ?? "", err.message);
    const { httpStatus, message } = classifyAiError(err);
    return NextResponse.json(
      { error: message, retryable: true, stats },
      { status: httpStatus }
    );
  }
}
