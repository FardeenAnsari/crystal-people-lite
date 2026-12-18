"use client";

import { RotateCcw } from "lucide-react";
import { HazardStripe, CrystalWordmark } from "@/components/graphics";
import { LcdReadout, Plate } from "@/components/yard-primitives";
import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-frost-paper px-6 py-12">
      <div className="mb-6">
        <CrystalWordmark />
      </div>
      <Plate rivets className="w-full max-w-md overflow-hidden text-center">
        <HazardStripe height={10} />
        <div className="flex flex-col items-center space-y-4 p-8">
          <LcdReadout value="FAULT" tone="red" size="lg" />
          <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[0.04em]">
            Terminal read interrupted
          </h1>
          <p className="text-sm text-muted-foreground">
            We could not load this manifest. Saved reviews remain untouched.
          </p>
          <Button onClick={() => reset()} className="mt-2 font-display text-base font-extrabold uppercase tracking-[0.08em]">
            <RotateCcw className="h-4 w-4" />
            Retry readout
          </Button>
        </div>
      </Plate>
    </main>
  );
}
