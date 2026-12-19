import Link from "next/link";
import { ContainerDoors, CrystalWordmark } from "@/components/graphics";
import { Tile } from "@/components/yard-primitives";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center floor-ink px-6 py-12">
      <div className="surface-ink mb-6 border-0 bg-transparent">
        <CrystalWordmark />
      </div>
      <Tile className="flex w-full max-w-md flex-col items-center space-y-4 p-8 text-center">
        <ContainerDoors paint="blue" ajar width={150} />
        <span className="font-stencil text-xs tracking-[0.12em] uppercase text-reefer-blue">
          404
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          This container isn&apos;t in the yard.
        </h1>
        <p className="text-sm text-muted-text">
          That link does not match an active employee or dashboard screen.
        </p>
        <Link
          href="/"
          className="t-press inline-flex h-10 items-center justify-center rounded-[9px] border border-cta-edge bg-cta px-5 text-sm font-semibold text-on-cta hover:bg-cta-hover"
        >
          Back to dashboard
        </Link>
      </Tile>
    </main>
  );
}
