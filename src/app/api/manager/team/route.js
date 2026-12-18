import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getTeamOverview } from "@/lib/data";

export async function GET() {
  const { status } = await requireRole("manager");
  if (status === 401) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (status === 403) {
    return NextResponse.json({ error: "Manager access required." }, { status: 403 });
  }

  try {
    const overview = await getTeamOverview();
    return NextResponse.json(overview);
  } catch (err) {
    console.error("Team overview error:", err.message);
    return NextResponse.json(
      { error: "Could not load team overview. Try again." },
      { status: 500 }
    );
  }
}
