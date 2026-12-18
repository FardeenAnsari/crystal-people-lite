import Link from "next/link";
import { Card } from "@/components/ui/card";
import { BrandMark } from "@/components/brand-mark";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-12">
      <div className="mb-6">
        <BrandMark />
      </div>
      <Card className="w-full max-w-md space-y-4 p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">404</p>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="text-sm text-muted-foreground">
          That link does not match an active employee or dashboard screen.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-[#142f54]"
          >
            Return to workspace
          </Link>
        </div>
      </Card>
    </main>
  );
}
