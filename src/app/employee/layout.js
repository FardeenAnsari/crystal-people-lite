import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppHeader } from "@/components/app-header";

export const dynamic = "force-dynamic";

export default async function EmployeeLayout({ children }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "employee") redirect("/manager");

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader user={session} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
