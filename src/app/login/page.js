import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="min-h-dvh bg-background lg:grid lg:grid-cols-12">
      <section className="flex flex-col justify-between bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:col-span-5 lg:px-12 lg:py-12">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/15"
            aria-hidden="true"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L4 7v10l8 5 8-5V7l-8-5z" />
              <path d="M12 22V12" />
              <path d="M20 7l-8 5-8-5" className="stroke-[#67e8f9]" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">Crystal People</p>
            <p className="text-xs text-slate-300">Cold-chain operations</p>
          </div>
        </div>

        <div className="my-10 space-y-5 lg:my-0">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#67e8f9]">
            Monthly Performance Check-ins
          </p>
          <h1 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Clear feedback for teams running at sub-zero precision.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Track output quality, attendance, and teamwork across your 20-person operations floor.
            Write sharper reviews with grounded AI suggestions, and give every employee a clear view of their progress.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-left">
          <div>
            <p className="text-lg font-semibold tabular-nums text-white">20</p>
            <p className="text-xs text-slate-300">Team members</p>
          </div>
          <div>
            <p className="text-lg font-semibold tabular-nums text-white">3</p>
            <p className="text-xs text-slate-300">Core dimensions</p>
          </div>
          <div>
            <p className="text-lg font-semibold tabular-nums text-white">1–5</p>
            <p className="text-xs text-slate-300">Monthly scale</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="w-full max-w-xl space-y-6">
          <div className="flex items-center justify-between lg:block">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Sign in to Crystal People
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick a role card below or enter any seeded workspace email.
              </p>
            </div>
            <div className="hidden lg:hidden">
              <BrandMark compact />
            </div>
          </div>

          <LoginForm demoPasswordHint={process.env.DEMO_PASSWORD ?? ""} />
        </div>
      </section>
    </main>
  );
}
