"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Loader2 } from "lucide-react";
import { CrystalWordmark } from "@/components/graphics/ornaments";
import { LcdReadout } from "@/components/yard-primitives";
import { YardAvatar } from "@/components/yard-avatar";
import { formatPeriod, getCurrentPeriod } from "@/lib/utils";
import { getContainerId } from "@/lib/container-id";

export function AppHeader({ user }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const homeHref = user.role === "manager" ? "/manager" : "/employee";
  const periodCode = formatPeriod(getCurrentPeriod(), { short: true }).toUpperCase();
  const unitId = getContainerId(user.id);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-steel-ink bg-steel-ink text-frost-paper">
      <div className="ribbed-dark">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href={homeHref} className="rounded-[2px] transition-opacity hover:opacity-90">
              <CrystalWordmark light />
            </Link>

            <div className="hidden h-7 w-[2px] bg-lockbar-steel/35 md:block" aria-hidden="true" />

            <LcdReadout
              value={periodCode}
              tone="green"
              size="sm"
              className="hidden md:inline-flex"
            />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <YardAvatar userId={user.id} name={user.name} size="sm" />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-frost-paper">{user.name}</span>
                <span className="font-stencil text-[10px] tracking-[0.08em] uppercase text-[#b8c4c9]">
                  {unitId} · {user.role}
                </span>
              </div>
            </div>

            <div className="sm:hidden">
              <YardAvatar userId={user.id} name={user.name} size="xs" />
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[2px] border-2 border-lockbar-steel/60 bg-steel-panel px-3 text-xs font-semibold uppercase tracking-[0.06em] text-frost-paper transition-colors hover:border-hivis-yellow hover:text-hivis-yellow disabled:opacity-50"
            >
              {signingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>
      <div className="ribbed-band-h" aria-hidden="true" />
    </header>
  );
}
