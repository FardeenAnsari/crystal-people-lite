"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeSlash,
  CircleNotch,
  ClipboardText,
  User,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Tile, Tag } from "@/components/yard-primitives";
import { cn } from "@/lib/utils";

const ROLE_CARDS = [
  {
    id: "manager",
    label: "Manager",
    desc: "Team overview, monthly reviews, AI checks.",
    defaultEmail: "meera.iyer@crystal.demo",
    icon: ClipboardText,
  },
  {
    id: "employee",
    label: "Employee",
    desc: "Personal scores, trend chart, growth summary.",
    defaultEmail: "aarav.sharma@crystal.demo",
    icon: User,
  },
];

export function LoginForm({ demoUsers = [], demoPasswordHint }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const normalized = email.trim().toLowerCase();
  const matchedUser = demoUsers.find((u) => u.email.toLowerCase() === normalized);
  const activeRole = matchedUser?.role ?? null;

  const fallbackUsers = [
    { id: "m1", name: "Meera Iyer", role: "manager", email: "meera.iyer@crystal.demo" },
    { id: "m2", name: "Rahul Khanna", role: "manager", email: "rahul.khanna@crystal.demo" },
    { id: "e1", name: "Diya Patel", role: "employee", email: "diya.patel@crystal.demo" },
  ];
  const directory = demoUsers.length > 0 ? demoUsers : fallbackUsers;

  function selectRole(card) {
    setEmail(card.defaultEmail);
    setError("");
  }

  function pickAccount(acct) {
    setEmail(acct.email);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter both your work email and demo password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Incorrect email or password.");
        return;
      }

      const destination = data.user?.role === "manager" ? "/manager" : "/employee";
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error while signing in. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-lg space-y-4">
      <Tile motion className="space-y-5">
        <div>
          <p className="font-stencil text-[11px] uppercase tracking-[0.12em] text-muted-text">Demo access</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-muted-text">
            Pick a role to fill a demo account, or type any work email below.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Quick role shortcuts">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            const active = activeRole === card.id;
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectRole(card)}
                className={cn(
                  "t-press cursor-pointer rounded-[12px] border p-3.5 text-left",
                  active
                    ? "surface-ink"
                    : "border-line bg-tile hover:bg-frost hover:border-line-strong"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border",
                      active
                        ? "border-cta-edge bg-cta text-on-cta"
                        : "border-line bg-frost text-muted-strong"
                    )}
                  >
                    <Icon className="h-4 w-4" weight="regular" aria-hidden="true" />
                  </span>
                  <p className="font-display text-base font-semibold text-ink">{card.label}</p>
                </div>
                <p className="mt-2.5 text-xs leading-snug text-muted-strong">{card.desc}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Work email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@crystal.demo"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="login-password">Demo password</Label>
              {demoPasswordHint ? (
                <button
                  type="button"
                  onClick={() => setPassword(demoPasswordHint)}
                  className="inline-flex min-h-[36px] cursor-pointer items-center text-xs font-semibold text-reefer-blue hover:underline"
                >
                  Fill password
                </button>
              ) : null}
            </div>
            <div className="relative">
              <Input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter shared demo password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                className="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-muted-text hover:text-ink"
              >
                {showPassword ? (
                  <EyeSlash className="h-4 w-4" weight="regular" />
                ) : (
                  <Eye className="h-4 w-4" weight="regular" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[9px] border border-attention-200 bg-tint-clay px-3.5 py-2 text-xs font-semibold text-status-attention-text"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <CircleNotch className="t-spin h-4 w-4" weight="regular" />
                Signing in...
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="h-4 w-4" weight="regular" />
              </>
            )}
          </Button>
        </form>
      </Tile>

      {/* Scrollable Demo credentials tile (all seeded accounts) */}
      <Tile motion className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink">
              Demo credentials ({directory.length})
            </p>
            <p className="text-[11px] text-muted-text">
              Scroll to pick any account · shared password shown
            </p>
          </div>
          {demoPasswordHint ? (
            <Tag tone="neutral" className="font-mono text-xs normal-case tracking-normal text-ink">
              {demoPasswordHint}
            </Tag>
          ) : null}
        </div>

        <ul
          className="h-[212px] divide-y divide-line overflow-y-auto overscroll-contain rounded-[9px] border border-line bg-frost/55"
          aria-label="Seeded demo accounts"
        >
          {directory.map((acct) => {
            const active = normalized === acct.email.toLowerCase();
            return (
              <li key={acct.id ?? acct.email}>
                <button
                  type="button"
                  onClick={() => pickAccount(acct)}
                  className={cn(
                    "t-field flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-xs",
                    active ? "bg-tint-sky text-ink" : "hover:bg-tile"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{acct.name}</p>
                    <p className="truncate font-mono text-[11px] text-muted-text">{acct.email}</p>
                  </div>
                  <Tag tone={acct.role === "manager" ? "sky" : "neutral"} className="capitalize">
                    {acct.role}
                  </Tag>
                </button>
              </li>
            );
          })}
        </ul>
      </Tile>
    </div>
  );
}
