import type { ReactNode } from "react";
import { TopBar } from "@/components/top-bar/TopBar";

export default function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar role="employee" />
      {children}
    </>
  );
}
