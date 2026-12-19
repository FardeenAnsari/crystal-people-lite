"use client";

import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { CrystalWordmark } from "@/components/graphics";
import { Tile } from "@/components/yard-primitives";
import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center floor-ink px-6 py-12">
      <div className="surface-ink mb-6 border-0 bg-transparent">
        <CrystalWordmark />
      </div>
      <Tile tint="clay" className="flex w-full max-w-md flex-col items-center space-y-3 p-8 text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Could not load this view
        </h1>
        <p className="text-sm text-muted-strong">
          Your saved reviews are safe. Try refreshing this screen.
        </p>
        <div className="pt-2">
          <Button onClick={() => reset()}>
            <ArrowCounterClockwise className="h-4 w-4" weight="regular" />
            Retry
          </Button>
        </div>
      </Tile>
    </main>
  );
}
