"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SignOut, CircleNotch, CaretDown } from "@phosphor-icons/react";
import { CrystalWordmark } from "@/components/graphics/ornaments";
import { YardAvatar } from "@/components/yard-avatar";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
} from "@/components/ui/menu";
import { getContainerId } from "@/lib/container-id";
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
  const unitId = getContainerId(user.id);

  return (
    <header className="surface-ink sticky top-0 z-30 border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            href={homeHref}
            className="t-press rounded-[8px] hover:opacity-85"
          >
            <CrystalWordmark />
          </Link>
          <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />
          <span className="hidden items-center gap-2 sm:inline-flex">
            <span className="h-2 w-2 rounded-[2px] bg-cta" aria-hidden="true" />
            <span className="font-stencil text-[11px] uppercase tracking-[0.12em] text-muted-strong">
              Cycle open · {monthLabel}
            </span>
          </span>
        </div>

        <Menu>
          <MenuTrigger
            aria-label="Open account menu"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[10px] border border-transparent px-2 py-1 hover:border-line hover:bg-tile focus-visible:border-reefer-blue"
          >
            <YardAvatar userId={user.id} name={user.name} size="sm" />
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-sm font-semibold text-ink">{user.name}</p>
              <p className="text-xs capitalize text-muted-text">{user.role}</p>
            </div>
            <CaretDown
              className="h-3.5 w-3.5 text-muted-text"
              weight="regular"
              aria-hidden="true"
            />
          </MenuTrigger>

          <MenuContent align="end" sideOffset={8} className="w-56">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted-text">{user.email}</p>
              <p className="mt-1 font-stencil text-[10px] tracking-[0.08em] uppercase text-muted-text">
                {unitId}
              </p>
            </div>
            <MenuSeparator />
            <MenuItem
              disabled={signingOut}
              onClick={handleSignOut}
              className="min-h-[38px] text-status-attention-text data-[highlighted]:bg-tint-clay"
            >
              {signingOut ? (
                <CircleNotch className="t-spin h-4 w-4" weight="regular" aria-hidden="true" />
              ) : (
                <SignOut className="h-4 w-4" weight="regular" aria-hidden="true" />
              )}
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </header>
  );
}
