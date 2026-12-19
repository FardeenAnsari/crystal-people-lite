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
      <main className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
