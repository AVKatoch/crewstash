"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { type SignupState, signUp } from "~/app/signup/signup-action";
import { GoogleSignInButton } from "~/components/auth/oauth-buttons";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

const initialState: SignupState = { status: "idle" };

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUp, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.status !== "check-email") return;
    const channel = new BroadcastChannel("crewstash-auth");
    channel.onmessage = (event) => {
      if (event.data?.type === "email-confirmed") {
        router.push("/onboarding");
      }
    };
    return () => channel.close();
  }, [state.status, router]);

  if (state.status === "check-email") {
    return (
      <div className="rounded-md border border-border bg-muted/50 p-4 text-sm text-foreground">
        Check your email to confirm your account — this page will move on by
        itself once you do.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <GoogleSignInButton />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        or
        <div className="h-px flex-1 bg-border" />
      </div>
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            name="email"
            required
            autoComplete="email"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>
        {state.status === "error" && (
          <p className="text-sm text-destructive">{state.message}</p>
        )}
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
