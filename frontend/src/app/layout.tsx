import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Talent Match",
  description: "Internal bench and resource request tool.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
