"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/utils/supabase/client";

/** What the login service says, in words that help. */
function explain(error: { message: string; status?: number }) {
  if (error.message === "Invalid login credentials")
    return "That email and password don't match. Check both and try again.";
  // No status, or a server one: it never got as far as checking anything.
  if (/fetch|network/i.test(error.message) || (error.status ?? 400) >= 500)
    return "Chorus can't reach its login service right now. Try again in a few minutes.";
  return error.message;
}

/** Login and signup: the same two fields, a different verb. */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const login = mode === "login";
  const router = useRouter();
  // proxy.ts parks the original destination here when it bounces someone.
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [loading, setLoading] = useState(false);
  // The address a confirmation link went to, once there is one.
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    // Set by /auth/callback when the provider sent them back empty-handed.
    params.get("error") ? "Google sign-in didn't finish. Try again." : null,
  );

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = form.get("email") as string;
    const password = form.get("password") as string;
    const auth = createClient().auth;

    const { data, error: refused } = login
      ? await auth.signInWithPassword({ email, password })
      : await auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });

    if (refused) {
      setError(explain(refused));
      setLoading(false);
    } else if (!login && !data.session) {
      // Email confirmation is on: there is an account but nobody is signed in.
      setSentTo(email);
      setLoading(false);
    } else {
      // The server has to see the new cookies before the next page renders.
      router.refresh();
      router.push(next);
    }
  };

  if (sentTo) {
    return (
      <Shell title="Check your email">
        <div role="status" className="space-y-4 text-lg">
          <p>
            We sent a link to <strong className="break-all">{sentTo}</strong>.
            Open it to finish creating your account.
          </p>
          <p>Nothing there after a few minutes? Look in your spam folder.</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setSentTo(null)}
          className="mt-6"
        >
          Use a different email
        </Button>
      </Shell>
    );
  }

  const verb = login ? "Log in" : "Create an account";
  return (
    <Shell
      title={verb}
      detail={
        login
          ? "Your diary is where you left it."
          : "Keep a diary of the albums you hear, rate them, and write about the ones that deserve it."
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block font-semibold">
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block font-semibold">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete={login ? "current-password" : "new-password"}
            minLength={login ? undefined : 6}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? "auth-error" : login ? undefined : "password-hint"
            }
          />
          {error ? (
            <p id="auth-error" role="alert" className="mt-2 text-red">
              {error}
            </p>
          ) : (
            !login && (
              <p id="password-hint" className="mt-2 text-sm text-quiet">
                At least 6 characters.
              </p>
            )
          )}
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full"
        >
          {loading ? (login ? "Logging in" : "Creating your account") : verb}
        </Button>
      </form>
      <GoogleButton next={next} />
      <p className="mt-6 flex flex-wrap items-center gap-x-2 border-t border-ink/20 pt-4">
        {login ? "New here?" : "Already have an account?"}
        <Link
          href={`/${login ? "signup" : "login"}?next=${encodeURIComponent(next)}`}
          className="flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          {login ? "Create an account" : "Log in"}
        </Link>
      </p>
    </Shell>
  );
}

function Shell({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-12 lg:pt-10">
      <div className="lg:col-span-6">
        <h1 className="type-title text-[clamp(2.25rem,6vw,5rem)]">{title}</h1>
        {detail && <p className="mt-4 max-w-md text-lg">{detail}</p>}
      </div>
      <div className="max-w-md lg:col-span-5 lg:col-start-8 lg:max-w-none">
        {children}
      </div>
    </div>
  );
}
