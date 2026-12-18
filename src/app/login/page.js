import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ContainerStack, CrystalWordmark, FrostCorner } from "@/components/graphics";
import { LoginForm } from "@/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="min-h-dvh bg-frost p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: soft tinted container visual tile */}
        <section className="bento-tile relative flex flex-col justify-between overflow-hidden bg-tint-sky p-6 sm:p-8 lg:col-span-6 lg:p-10">
          <FrostCorner className="absolute right-0 top-0" />

          <div className="relative z-10">
            <CrystalWordmark />
          </div>

          <div className="relative z-10 my-6 space-y-5 lg:my-0">
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                Monthly check-ins for cold-chain operations.
              </h1>
              <p className="max-w-md text-[15px] leading-relaxed text-muted-strong">
                Track output quality, attendance, and teamwork across your 20-person team with clear feedback and simple AI suggestions.
              </p>
            </div>

            <ContainerStack className="hidden max-w-sm sm:block" />
          </div>

          <p className="relative z-10 hidden text-xs font-medium text-muted-strong sm:block">
            Crystal Group · Internal operations console
          </p>
        </section>

        {/* Right: Sign-in tile */}
        <section className="flex items-center justify-center lg:col-span-6 lg:px-6">
          <LoginForm demoPasswordHint={process.env.DEMO_PASSWORD ?? ""} />
        </section>
      </div>
    </main>
  );
}
