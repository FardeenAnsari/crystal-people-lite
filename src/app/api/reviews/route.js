import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { runAutoTag } from "@/lib/gemini";
import { getCurrentPeriod } from "@/lib/utils";

const reviewSchema = z.object({
  employeeId: z.string().uuid("Invalid employee ID."),
  period: z
    .string()
    .regex(/^\d{4}-\d{2}-01$/, "Period must be the first day of a month (YYYY-MM-01).")
    .optional(),
  output_quality: z.number().int().min(1).max(5),
  attendance: z.number().int().min(1).max(5),
  teamwork: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters of specific feedback.")
    .max(2000, "Keep feedback under 2,000 characters."),
});

export async function POST(request) {
  const { session, status } = await requireRole("manager");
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

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your review inputs." },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const period = payload.period ?? getCurrentPeriod();

  try {
    const supabase = getSupabaseAdmin();

    const { data: employee, error: empError } = await supabase
      .from("users")
      .select("id")
      .eq("id", payload.employeeId)
      .eq("role", "employee")
      .maybeSingle();

    if (empError) {
      console.error("Employee check failed:", empError.message);
      return NextResponse.json({ error: "Could not verify employee." }, { status: 500 });
    }
    if (!employee) {
      return NextResponse.json({ error: "Employee not found." }, { status: 404 });
    }

    const { data: review, error: saveError } = await supabase
      .from("reviews")
      .upsert(
        {
          employee_id: payload.employeeId,
          manager_id: session.id,
          period,
          output_quality: payload.output_quality,
          attendance: payload.attendance,
          teamwork: payload.teamwork,
          comment: payload.comment,
        },
        { onConflict: "employee_id,period" }
      )
      .select("id, employee_id, manager_id, period, output_quality, attendance, teamwork, comment, ai_tags, created_at")
      .single();

    if (saveError) {
      console.error("Review upsert failed:", saveError.message);
      return NextResponse.json(
        { error: "Could not save review. Try again." },
        { status: 500 }
      );
    }

    // Auto-tagging never blocks saving the review.
    let savedReview = review;
    let aiTagsStatus = "skipped";
    try {
      const aiTags = await runAutoTag({
        scores: {
          output_quality: payload.output_quality,
          attendance: payload.attendance,
          teamwork: payload.teamwork,
        },
        comment: payload.comment,
      });

      const { data: updated, error: tagError } = await supabase
        .from("reviews")
        .update({ ai_tags: aiTags })
        .eq("id", review.id)
        .select("id, employee_id, manager_id, period, output_quality, attendance, teamwork, comment, ai_tags, created_at")
        .single();

      if (!tagError && updated) {
        savedReview = updated;
        aiTagsStatus = "applied";
      }
    } catch (tagErr) {
      console.error("Auto-tagging skipped:", tagErr.status ?? "", tagErr.message);
    }

    return NextResponse.json({ review: savedReview, aiTagsStatus }, { status: 200 });
  } catch (err) {
    console.error("Save review error:", err.message);
    return NextResponse.json(
      { error: "Could not save review. Try again." },
      { status: 500 }
    );
  }
}
