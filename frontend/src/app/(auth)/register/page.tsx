import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Talent Match · Register" };

export default function RegisterPage() {
  return <RegisterForm />;
}
