import Link from "next/link";
import { ContainerDoors, CrystalWordmark, HazardStripe } from "@/components/graphics";
import { LcdReadout, Plate } from "@/components/yard-primitives";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-frost-paper px-6 py-12">
      <div className="mb-6">
        <CrystalWordmark />
      </div>
      <Plate rivets className="w-full max-w-md overflow-hidden text-center">
        <HazardStripe height={8} />
        <div className="flex flex-col items-center space-y-4 p-8">
          <ContainerDoors paint="blue" ajar width={170} />
          <LcdReadout value="ERR 404" tone="amber" size="md" />
          <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[0.04em]">
            This container isn&apos;t in the yard.
          </h1>
          <p className="text-sm text-muted-foreground">
            Check the unit link or return to your assigned terminal screen.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-[2px] border-2 border-steel-ink bg-container-red px-5 font-display text-base font-extrabold uppercase tracking-[0.08em] text-frost-paper plate-shadow-sm hover:bg-[#9c2f23]"
            >
              Return to terminal
            </Link>
          </div>
        </div>
      </Plate>
    </main>
  );
}
