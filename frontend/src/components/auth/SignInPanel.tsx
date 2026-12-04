"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inputClass, primaryPill, secondaryPill, textLink } from "./styles";

// Domains allowed to sign in (docs/SECURITY.md). Not enforced yet: no auth.
const ALLOWED_DOMAINS = "@telus.com, @telusdigital.com, @gm2dev.com and @willowtree.com";

/**
 * Sign-in options: Google, or email and password.
 * UI only: no auth exists yet, so both paths open the recruiter screens.
 */
export function SignInPanel() {
  const router = useRouter();
  const [useEmail, setUseEmail] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/overview");
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-balance md:text-2xl">
          Sign in with your <span className="text-telus-purple md:text-inherit">work account</span>
        </h1>
        <p className="text-pretty text-muted-foreground">Digital Agency bench, requests and matches.</p>
      </div>

      {useEmail ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Work email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="name@company.com"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          </div>
          <Button type="submit" className={`${primaryPill} mt-2`}>
            Sign in
          </Button>
          <Button type="button" variant="ghost" onClick={() => setUseEmail(false)} className="self-center text-telus-purple">
            <ArrowLeft aria-hidden="true" />
            Back to Google sign-in
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <Button asChild className={primaryPill}>
            <Link href="/overview">
              <Lock aria-hidden="true" className="size-5" />
              Continue with Google
            </Link>
          </Button>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button type="button" variant="outline" onClick={() => setUseEmail(true)} className={secondaryPill}>
            <Mail aria-hidden="true" className="size-5" />
            Use email and password
          </Button>
        </div>
      )}

      <p className="text-sm text-muted-foreground">Only {ALLOWED_DOMAINS} accounts.</p>

      <p className="border-t pt-4 text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className={textLink}>
          Register
        </Link>
      </p>
    </>
  );
}
