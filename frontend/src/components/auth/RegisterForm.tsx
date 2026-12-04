"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordChecklist } from "./PasswordChecklist";
import { meetsAllRules } from "./password-rules";
import { inputClass, primaryPill, textLink } from "./styles";

/**
 * Account sign-up with email and password.
 * UI only: nothing is stored. A valid submit returns to sign-in.
 */
export function RegisterForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [weak, setWeak] = useState(false);
  const [mismatch, setMismatch] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!meetsAllRules(password)) {
      setWeak(true);
      return;
    }
    if (data.get("password") !== data.get("confirm")) {
      setMismatch(true);
      return;
    }
    router.push("/sign-in");
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-balance md:text-2xl">
          Create your <span className="text-telus-purple md:text-inherit">account</span>
        </h1>
        <p className="text-pretty text-muted-foreground">Use your work email.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" required className={inputClass} />
        </div>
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
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setWeak(false);
            }}
            aria-invalid={weak || undefined}
            aria-describedby={weak ? "password-rules password-error" : "password-rules"}
            className={inputClass}
          />
          <PasswordChecklist id="password-rules" password={password} />
          {weak && (
            <p id="password-error" role="alert" className="text-xs text-destructive">
              Password does not meet all the requirements.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={mismatch || undefined}
            aria-describedby={mismatch ? "confirm-error" : undefined}
            onChange={() => setMismatch(false)}
            className={inputClass}
          />
          {mismatch && (
            <p id="confirm-error" role="alert" className="text-xs text-destructive">
              Passwords do not match.
            </p>
          )}
        </div>
        <Button type="submit" className={`${primaryPill} mt-2`}>
          Create account
        </Button>
      </form>

      <p className="border-t pt-4 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className={textLink}>
          Sign in
        </Link>
      </p>
    </>
  );
}
