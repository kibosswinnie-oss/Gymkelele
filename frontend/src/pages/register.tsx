import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { roleHome } from "@/types/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  function update(key: keyof typeof form) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    try {
      const user = await register(form);
      navigate(roleHome(user.role), { replace: true });
    } catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message);
        setFieldErrors(cause.fieldErrors);
      } else {
        setError("Could not create the account. Check your connection and try again.");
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

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Start free</p>
          <h1 className="mt-2 text-2xl font-semibold">Create your account</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Members join a gym, book classes and pay by M-Pesa.
          </p>

          {error ? (
            <div className="mt-4">
              <FormAlert tone="error">{error}</FormAlert>
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <Field label="Full name" htmlFor="fullName" error={fieldErrors.fullName}>
              <Input
                id="fullName"
                autoComplete="name"
                required
                placeholder="Wanjiku Kamau"
                value={form.fullName}
                onChange={update("fullName")}
              />
            </Field>
            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={update("email")}
              />
            </Field>
            <Field
              label="Phone"
              htmlFor="phone"
              error={fieldErrors.phone}
              hint="Optional. Used for M-Pesa payment prompts."
            >
              <Input
                id="phone"
                autoComplete="tel"
                placeholder="254712345678"
                value={form.phone}
                onChange={update("phone")}
              />
            </Field>
            <Field
              label="Password"
              htmlFor="password"
              error={fieldErrors.password}
              hint="At least 8 characters with a letter and a number."
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                value={form.password}
                onChange={update("password")}
              />
            </Field>
            <Field
              label="Confirm password"
              htmlFor="confirmPassword"
              error={fieldErrors.confirmPassword}
            >
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
              />
            </Field>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Creating account…" : "Create account"}
              {pending ? null : <ArrowRight className="size-4" aria-hidden />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-fg-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-lime hover:text-lime-dim">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
