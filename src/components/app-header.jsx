"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Loader2 } from "lucide-react";
import { CrystalWordmark } from "@/components/graphics/ornaments";
import { YardAvatar } from "@/components/yard-avatar";
import { formatPeriod, getCurrentPeriod } from "@/lib/utils";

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
  const monthLabel = formatPeriod(getCurrentPeriod());

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-tile">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href={homeHref} className="rounded-[8px] transition-opacity hover:opacity-85">
            <CrystalWordmark />
          </Link>
          <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />
          <span className="hidden text-sm font-medium text-muted-text sm:inline">
            {monthLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2.5 sm:flex">
            <YardAvatar userId={user.id} name={user.name} size="sm" />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink">{user.name}</p>
              <p className="text-xs capitalize text-muted-text">{user.role}</p>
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
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-line bg-tile px-3 text-xs font-semibold text-ink transition-colors hover:bg-frost disabled:opacity-50"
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
    </header>
  );
}
