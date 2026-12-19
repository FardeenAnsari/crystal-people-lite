import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppHeader } from "@/components/app-header";

export const dynamic = "force-dynamic";

export default async function EmployeeLayout({ children }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "employee") redirect("/manager");

  return (
    <div className="relative min-h-dvh">
      <AppHeader user={session} />
      <div aria-hidden="true" className="deck-band pointer-events-none absolute inset-x-0 top-16 h-[260px] sm:h-[300px]" />
      <main className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
