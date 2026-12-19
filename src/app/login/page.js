import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { CrystalWordmark, FrostCorner } from "@/components/graphics";
import { MotionTilesScope } from "@/components/motion-primitives";
import { LoginForm } from "@/components/login-form";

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
    <main className="min-h-dvh bg-frost p-4 sm:p-6 lg:p-8">
      <MotionTilesScope className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: clean Crystal People (Lite) brand tile */}
        <section
          data-motion-tile=""
          className="bento-tile relative flex flex-col justify-between overflow-hidden border-brand-200 bg-tint-sky p-6 sm:p-8 lg:col-span-6 lg:p-10"
        >
          <FrostCorner className="absolute right-0 top-0" />

          <div className="relative z-10 space-y-6">
            <CrystalWordmark size="lg" />

            <h1 className="max-w-sm font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Monthly check-ins for Crystal teams.
            </h1>
          </div>

          <div className="relative z-10 mt-8 hidden items-end justify-end sm:flex">
            <Image
              src="/crystal-containers.png"
              alt="Crystal Cold Chain Solution Company refrigerated containers"
              width={1774}
              height={887}
              priority
              sizes="(max-width: 1024px) 100vw, 520px"
              className="h-auto w-full max-w-[520px] select-none object-contain"
            />
          </div>

          <p className="relative z-10 mt-4 hidden text-xs font-medium text-muted-strong sm:block">
            Crystal Group · Performance check-ins
          </p>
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
