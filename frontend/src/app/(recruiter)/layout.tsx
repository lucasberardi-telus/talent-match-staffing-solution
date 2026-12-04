import type { ReactNode } from "react";
import { TopBar } from "@/components/top-bar/TopBar";

export default function RecruiterLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar role="recruiter" />
      {children}
    </>
  );
}
