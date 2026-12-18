"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { YardAvatar } from "@/components/yard-avatar";
import { HazardStripe } from "@/components/graphics/ornaments";
import { Plate, StencilLabel } from "@/components/yard-primitives";
import { cn } from "@/lib/utils";

const GATES = [
  {
    id: "manager",
    gateLabel: "Manager Gate",
    sub: "Yard status, unit reviews, AI check",
    userId: "meera-iyer-gate",
    name: "Meera Iyer",
    email: "meera.iyer@crystal.demo",
    paint: "bg-container-red",
    unitTag: "YARD-MGR",
  },
  {
    id: "employee",
    gateLabel: "Employee Gate",
    sub: "My journey, score log, growth note",
    userId: "diya-patel-gate",
    name: "Diya Patel",
    email: "diya.patel@crystal.demo",
    paint: "bg-reefer-blue",
    unitTag: "UNIT-EMP",
  },
];

const QUICK_ACCOUNTS = [
  { label: "Meera (Mgr)", email: "meera.iyer@crystal.demo", role: "manager" },
  { label: "Rahul (Mgr)", email: "rahul.khanna@crystal.demo", role: "manager" },
  { label: "Diya (Rising)", email: "diya.patel@crystal.demo", role: "employee" },
  { label: "Kabir (Recovery)", email: "kabir.singh@crystal.demo", role: "employee" },
  { label: "Reyansh (Alert)", email: "reyansh.joshi@crystal.demo", role: "employee" },
];

export function LoginForm({ demoPasswordHint }) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("manager");
  const [email, setEmail] = useState(GATES[0].email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gatePulse, setGatePulse] = useState(0);

  function selectGate(gate) {
    setSelectedRole(gate.id);
    setEmail(gate.email);
    setError("");
    setGatePulse((n) => n + 1);
  }

  function pickQuickAccount(account) {
    setSelectedRole(account.role);
    setEmail(account.email);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter both your work email and gate password.");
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
        setError(data.error ?? "Access denied. Check your email and password.");
        return;
      }

      const destination = data.user?.role === "manager" ? "/manager" : "/employee";
      router.push(destination);
      router.refresh();
    } catch {
      setError("Terminal connection error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Plate rivets className="w-full max-w-xl overflow-hidden p-0">
      <div className="flex items-center justify-between border-b-2 border-steel-ink bg-steel-ink px-5 py-3 text-frost-paper">
        <div>
          <p className="font-display text-2xl font-extrabold tracking-[0.06em] uppercase leading-none">
            Terminal Gate Pass
          </p>
          <p className="mt-1 font-stencil text-[10px] tracking-[0.14em] uppercase text-[#b8c4c9]">
            Select entry door
          </p>
        </div>
        <StencilLabel tone="yellow">Demo Access</StencilLabel>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div
          className="grid gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Choose an entry gate"
        >
          {GATES.map((gate) => {
            const active = selectedRole === gate.id;
            return (
              <button
                key={gate.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => selectGate(gate)}
                className={cn(
                  "group relative cursor-pointer overflow-hidden rounded-[2px] border-2 border-steel-ink p-3.5 text-left transition-transform duration-150 active:translate-x-[1px] active:translate-y-[1px]",
                  active
                    ? "bg-steel-ink text-frost-paper plate-shadow-sm"
                    : "bg-frost-paper text-steel-ink hover:bg-rime"
                )}
              >
                {/* Vertical lock-bar seam */}
                <span
                  className={cn(
                    "absolute bottom-0 right-3 top-0 w-1",
                    active ? "bg-hivis-yellow" : "bg-lockbar-steel/50"
                  )}
                  aria-hidden="true"
                />

                <div className="flex items-center gap-3 pr-3">
                  <YardAvatar userId={gate.userId} name={gate.name} size="sm" />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-extrabold tracking-[0.05em] uppercase leading-none">
                      {gate.gateLabel}
                    </p>
                    <p
                      className={cn(
                        "mt-1 font-stencil text-[10px] tracking-[0.08em] uppercase",
                        active ? "text-lcd-green" : "text-muted-foreground"
                      )}
                    >
                      {active ? "OPEN" : gate.unitTag}
                    </p>
                  </div>
                </div>

                <p
                  className={cn(
                    "mt-3 pr-3 text-xs leading-snug",
                    active ? "text-rime" : "text-muted-foreground"
                  )}
                >
                  {gate.sub}
                </p>
                <p
                  className={cn(
                    "mt-2 truncate pr-3 text-xs font-medium",
                    active ? "text-frost-paper" : "text-steel-ink"
                  )}
                >
                  {gate.name}
                </p>
              </button>
            );
          })}
        </div>

        <form
          key={gatePulse}
          onSubmit={handleSubmit}
          className="gate-enter space-y-4 border-t-2 border-steel-ink/15 pt-4"
          noValidate
        >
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
              <Label htmlFor="login-password">Gate password</Label>
              {demoPasswordHint ? (
                <button
                  type="button"
                  onClick={() => setPassword(demoPasswordHint)}
                  className="inline-flex min-h-[36px] cursor-pointer items-center px-1 font-stencil text-[11px] tracking-[0.08em] uppercase text-reefer-blue hover:underline"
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
                className="pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-steel-ink/80 hover:text-steel-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error ? (
            <div role="alert" className="overflow-hidden rounded-[2px] border-2 border-steel-ink">
              <HazardStripe height={6} />
              <p className="bg-destructive-soft px-3 py-2 text-xs font-semibold text-destructive">
                {error}
              </p>
            </div>
          ) : null}

          <Button type="submit" size="lg" className="h-12 w-full font-display text-lg font-extrabold tracking-[0.08em] uppercase" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Opening gate...
              </>
            ) : (
              <>
                Enter terminal
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Riveted Demo Credentials Plate */}
        <div className="rounded-[2px] border-2 border-steel-ink bg-rime/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-[0.06em]">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              Demo credentials plate
            </span>
            {demoPasswordHint ? (
              <code className="rounded-[2px] border border-steel-ink bg-steel-ink px-2 py-0.5 font-mono text-xs font-semibold text-lcd-green">
                {demoPasswordHint}
              </code>
            ) : null}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => pickQuickAccount(acct)}
                className={cn(
                  "min-h-[36px] cursor-pointer rounded-[2px] border border-steel-ink px-2.5 py-1 text-xs font-semibold transition-colors",
                  email === acct.email
                    ? "bg-steel-ink text-frost-paper"
                    : "bg-manifest-paper text-steel-ink hover:bg-white"
                )}
              >
                {acct.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Plate>
  );
}
