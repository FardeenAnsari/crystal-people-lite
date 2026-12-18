import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { getEmployeeWithReviews } from "@/lib/data";

const paramsSchema = z.object({
  employeeId: z.string().uuid("Invalid employee ID."),
});

export async function GET(_request, context) {
  const { status } = await requireRole("manager");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Manager access required." }, { status: 403 });
  }

  const params = await context.params;
  const parsed = paramsSchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid employee ID." }, { status: 400 });
  }

  try {
    const result = await getEmployeeWithReviews(parsed.data.employeeId);
    if (!result) {
      return NextResponse.json({ error: "Employee not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("Employee detail error:", err.message);
    return NextResponse.json(
      { error: "Could not load employee reviews. Try again." },
      { status: 500 }
    );
  }
}
