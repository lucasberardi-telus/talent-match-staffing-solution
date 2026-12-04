import type { Metadata } from "next";
import { SignInPanel } from "@/components/auth/SignInPanel";

export const metadata: Metadata = { title: "Talent Match · Sign in" };

export default function SignInPage() {
  return <SignInPanel />;
}
