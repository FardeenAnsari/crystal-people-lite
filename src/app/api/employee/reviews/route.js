import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getEmployeeDashboard } from "@/lib/data";

export async function GET() {
  const { session, status } = await requireRole("employee");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Employee access required." }, { status: 403 });
  }

  try {
    const data = await getEmployeeDashboard(session.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Employee reviews error:", err.message);
    return NextResponse.json(
      { error: "Could not load your reviews. Try again." },
      { status: 500 }
    );
  }
}
