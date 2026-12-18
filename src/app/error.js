"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-12">
      <Card className="w-full max-w-md space-y-4 p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-destructive-soft text-destructive">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="text-sm text-muted-foreground">
          We could not load this screen. Your saved reviews are safe.
        </p>
        <div className="pt-2">
          <Button onClick={() => reset()}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      </Card>
    </main>
  );
}
