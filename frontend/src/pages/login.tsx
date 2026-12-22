import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { roleHome } from "@/types/api";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    try {
      const user = await login(email, password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? roleHome(user.role), { replace: true });
    } catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message);
        setFieldErrors(cause.fieldErrors);
      } else {
        setError("Could not sign in. Check your connection and try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to home
        </Link>

        <Card className="p-7">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-lime text-lime-ink">
              <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-[17px] font-bold tracking-tight">GYMFLOW</span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Welcome back</p>
          <h1 className="mt-2 text-2xl font-semibold">Sign in to GYMFLOW</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Access your gym workspace, bookings and payments.
          </p>

          {error ? (
            <div className="mt-4">
              <FormAlert tone="error">{error}</FormAlert>
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field label="Password" htmlFor="password" error={fieldErrors.password}>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Signing in…" : "Sign in"}
              {pending ? null : <ArrowRight className="size-4" aria-hidden />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-fg-muted">
            New to GYMFLOW?{" "}
            <Link to="/register" className="font-medium text-lime hover:text-lime-dim">
              Create a member account
            </Link>
          </p>
        </Card>

        <p className="mt-6 text-center text-xs leading-relaxed text-fg-dim">
          Demo login: member@gymflow.test · Gymflow#2026
          <br />
          Run <code className="text-fg-muted">npm run db:seed</code> in the backend first.
        </p>
      </div>
    </div>
  );
}
