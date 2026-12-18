import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  ContainerStack,
  CrystalWordmark,
  FrostCrystal,
  FrostEdge,
  HazardStripe,
} from "@/components/graphics";
import { LcdReadout } from "@/components/yard-primitives";
import { LoginForm } from "@/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="min-h-dvh bg-frost-paper lg:grid lg:grid-cols-12">
      {/* Left: Dark Reefer Terminal Hero */}
      <section className="relative flex flex-col justify-between overflow-hidden border-b-2 border-steel-ink bg-steel-ink px-6 py-8 text-frost-paper sm:px-10 lg:col-span-6 lg:border-b-0 lg:border-r-2 lg:px-12 lg:py-10">
        <FrostEdge className="absolute left-0 top-0 opacity-90" />
        <FrostEdge className="absolute right-0 top-0 opacity-90" flip />
        <FrostCrystal size={34} color="#8b969c" className="absolute right-8 top-24 opacity-25" />

        {/* Subtle breath mist drifting from the reefer stack */}
        <div
          className="mist-layer pointer-events-none absolute left-4 top-[42%] h-24 w-72 rounded-full bg-[#d6e2e4] blur-2xl"
          aria-hidden="true"
        />
        <div
          className="mist-layer-slow pointer-events-none absolute left-20 top-[56%] h-20 w-80 rounded-full bg-[#8b969c] blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <CrystalWordmark light />
          <LcdReadout value="-18°C" tone="green" size="sm" />
        </div>

        <div className="relative z-10 my-5 space-y-5 lg:my-0 lg:space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-[0.02em] text-frost-paper sm:text-5xl lg:text-6xl">
              Reefer Yard
              <br />
              Check-in Console
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-rime">
              Monthly performance tracking for Crystal Group cold-chain operations. Log output, attendance, and teamwork across every unit.
            </p>
          </div>

          <ContainerStack className="hidden max-w-lg sm:block" />
        </div>

        <div className="relative z-10 hidden space-y-4 sm:block">
          <div className="flex flex-wrap items-end gap-4 border-t border-lockbar-steel/35 pt-4">
            <LcdReadout label="Units" value="20" tone="green" size="md" />
            <LcdReadout label="Metrics" value="03" tone="green" size="md" />
            <LcdReadout label="Scale" value="1-5" tone="amber" size="md" />
          </div>
          <HazardStripe height={6} />
        </div>
      </section>

      {/* Right: Gate Pass Login */}
      <section className="flex flex-col items-center justify-center px-4 py-8 sm:px-8 lg:col-span-6 lg:px-12">
        <LoginForm demoPasswordHint={process.env.DEMO_PASSWORD ?? ""} />
      </section>
    </main>
  );
}
