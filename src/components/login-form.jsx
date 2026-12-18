"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, UserRound, ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const DEMO_ACCOUNTS = [
  {
    id: "manager",
    label: "Manager",
    description: "Review your 20-person team, spot score trends, and publish monthly feedback.",
    name: "Meera Iyer",
    title: "Operations Manager",
    email: "meera.iyer@crystal.demo",
    altEmail: "rahul.khanna@crystal.demo",
    icon: Briefcase,
  },
  {
    id: "employee",
    label: "Employee",
    description: "Check your monthly scores, read feedback history, and view next-month goals.",
    name: "Aarav Sharma",
    title: "Warehouse Supervisor",
    email: "aarav.sharma@crystal.demo",
    altEmail: "diya.patel@crystal.demo",
    icon: UserRound,
  },
];

export function LoginForm({ demoPasswordHint }) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("manager");
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function selectAccount(account) {
    setSelectedRole(account.id);
    setEmail(account.email);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter both your work email and the demo password.");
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
        setError(data.error ?? "Sign-in failed. Check your details and try again.");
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
    <div className="w-full max-w-xl space-y-6">
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Choose a demo role">
        {DEMO_ACCOUNTS.map((account) => {
          const Icon = account.icon;
          const active = selectedRole === account.id;
          return (
            <button
              key={account.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => selectAccount(account)}
              className={cn(
                "cursor-pointer rounded-lg border bg-card p-4 text-left shadow-card transition-colors duration-150",
                active
                  ? "border-accent ring-2 ring-accent/20"
                  : "border-border hover:border-slate-300"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    active ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={cn(
                    "text-xs font-medium",
                    active ? "text-accent" : "text-muted-foreground"
                  )}
                >
                  {active ? "Selected" : "Select"}
                </span>
              </div>
              <div className="mt-3">
                <p className="text-sm font-semibold text-foreground">{account.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {account.description}
                </p>
              </div>
              <div className="mt-3 border-t border-border pt-2.5">
                <p className="text-xs font-medium text-foreground">{account.name}</p>
                <p className="truncate text-xs text-muted-foreground">{account.email}</p>
              </div>
            </button>
          );
        })}
      </div>

      <Card className="p-6">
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
                  className="cursor-pointer text-xs font-medium text-accent hover:underline"
                >
                  Fill demo password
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
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive-soft px-3 py-2 text-xs font-medium text-destructive"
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
                Sign in to workspace
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-accent-soft px-3.5 py-3 text-xs text-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-medium">Demo credentials</p>
            <p className="text-muted-foreground">
              Manager: <span className="font-medium text-foreground">meera.iyer@crystal.demo</span>
              {" "}or{" "}
              <span className="font-medium text-foreground">rahul.khanna@crystal.demo</span>
              <br />
              Employee: <span className="font-medium text-foreground">aarav.sharma@crystal.demo</span>
              {" "}or{" "}
              <span className="font-medium text-foreground">diya.patel@crystal.demo</span>
              {demoPasswordHint ? (
                <>
                  <br />
                  Shared password:{" "}
                  <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary">
                    {demoPasswordHint}
                  </code>
                </>
              ) : null}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
