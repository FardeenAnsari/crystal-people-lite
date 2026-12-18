"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { YardAvatar } from "@/components/yard-avatar";
import { Tile, Tag } from "@/components/yard-primitives";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    id: "manager",
    label: "Manager",
    desc: "Team overview, monthly reviews, AI checks.",
    userId: "meera-iyer-login",
    name: "Meera Iyer",
    email: "meera.iyer@crystal.demo",
    tint: "bg-tint-sky",
  },
  {
    id: "employee",
    label: "Employee",
    desc: "Scores, trend chart, growth summary.",
    userId: "diya-patel-login",
    name: "Diya Patel",
    email: "diya.patel@crystal.demo",
    tint: "bg-tint-sage",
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
  const [email, setEmail] = useState(ROLES[0].email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function selectRole(role) {
    setSelectedRole(role.id);
    setEmail(role.email);
    setError("");
  }

  function pickAccount(acct) {
    setSelectedRole(acct.role);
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
      <Tile className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            Sign in
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Pick a role below or enter any demo email.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Choose a role">
          {ROLES.map((role) => {
            const active = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => selectRole(role)}
                className={cn(
                  "cursor-pointer rounded-[12px] border p-3.5 text-left transition-colors",
                  active
                    ? "border-reefer-blue bg-tint-sky/75 ring-1 ring-reefer-blue/40"
                    : "border-line bg-tile hover:bg-frost"
                )}
              >
                <div className="flex items-center gap-3">
                  <YardAvatar userId={role.userId} name={role.name} size="sm" />
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-ink">{role.label}</p>
                    <p className="truncate text-xs text-muted-text">{role.name}</p>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-snug text-muted-strong">{role.desc}</p>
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
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[9px] border border-[#e3c3ba] bg-tint-clay px-3.5 py-2 text-xs font-semibold text-status-attention-text"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </Tile>

      {/* Demo credentials tile */}
      <Tile className="space-y-2.5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink">Demo credentials</span>
          {demoPasswordHint ? (
            <Tag tone="neutral" className="font-mono">
              {demoPasswordHint}
            </Tag>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACCOUNTS.map((acct) => (
            <button
              key={acct.email}
              type="button"
              onClick={() => pickAccount(acct)}
              className={cn(
                "min-h-[34px] cursor-pointer rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors",
                email === acct.email
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-frost text-ink hover:bg-tint-sky"
              )}
            >
              {acct.label}
            </button>
          ))}
        </div>
      </Tile>
    </div>
  );
}
