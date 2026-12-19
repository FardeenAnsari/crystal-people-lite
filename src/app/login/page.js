import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { CrystalWordmark } from "@/components/graphics";
import { MotionTilesScope } from "@/components/motion-primitives";
import { LoginForm } from "@/components/login-form";
import { formatPeriod, getCurrentPeriod } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getDemoUsers() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .select("id, name, email, role, title")
      .order("name", { ascending: true });

    if (error || !data) return [];

    return [...data].sort((a, b) => {
      if (a.role !== b.role) return a.role === "manager" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  } catch {
    return [];
  }
}

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "manager" ? "/manager" : "/employee");
  }

  const demoUsers = await getDemoUsers();

  return (
    <main className="floor-ink min-h-dvh p-4 sm:p-6 lg:p-8">
      <MotionTilesScope className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6">
        {/* Left: brand, straight on the dark grid */}
        <section
          data-motion-tile=""
          className="surface-ink relative flex flex-col justify-between gap-10 border-0 bg-transparent py-2 lg:col-span-6 lg:py-4 lg:pr-6"
        >
          <div className="flex items-center justify-between gap-4">
            <CrystalWordmark size="lg" />
            <span className="hidden items-center gap-2 rounded-[6px] border border-line px-2.5 py-1 sm:inline-flex">
              <span className="h-2 w-2 rounded-[2px] bg-cta" aria-hidden="true" />
              <span className="font-stencil text-[11px] uppercase tracking-[0.12em] text-muted-strong">
                Cycle open · {formatPeriod(getCurrentPeriod())}
              </span>
            </span>
          </div>

          <div className="space-y-7">
            <h1 className="max-w-xl font-display text-4xl font-bold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              Monthly check-ins for the people who keep the cold chain <span className="readout">cold.</span>
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-muted-strong">
              Managers score three things, write one honest note, and get a second read from AI.
              Everyone sees how their month went.
            </p>
            <dl className="grid max-w-md grid-cols-3 border-y border-line">
              {[
                ["3", "dimensions scored"],
                ["1–5", "clear scale"],
                ["4", "AI assists"],
              ].map(([value, label]) => (
                <div key={label} className="border-l border-line px-3 py-3 first:border-l-0 first:pl-0">
                  <dt className="readout font-display text-3xl font-bold tabular-nums">{value}</dt>
                  <dd className="mt-0.5 text-xs text-muted-strong">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hidden sm:block">
            <Image
              src="/crystal-containers.png"
              alt="Crystal Cold Chain Solution Company refrigerated containers"
              width={1774}
              height={887}
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              className="h-auto w-full max-w-[560px] select-none object-contain"
            />
            <p className="mt-4 font-stencil text-[11px] uppercase tracking-[0.12em] text-muted-text">
              Crystal Group · Cold Chain Solution Company
            </p>
          </div>
        </section>

        {/* Right: Sign-in tile */}
        <section className="flex items-center justify-center lg:col-span-6 lg:px-6">
          <LoginForm
            demoUsers={demoUsers}
            demoPasswordHint={process.env.DEMO_PASSWORD ?? ""}
          />
        </section>
      </MotionTilesScope>
    </main>
  );
}
