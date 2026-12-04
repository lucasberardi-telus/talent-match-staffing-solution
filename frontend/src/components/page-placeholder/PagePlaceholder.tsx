import type { ReactNode } from "react";

type Props = {
  title: string;
  /** Board title in the design canvas, e.g. "1.3 Bench". */
  canvasBoard: string;
  children?: ReactNode;
};

/** Temporary page body until a screen is built. */
export function PagePlaceholder({ title, canvasBoard, children }: Props) {
  return (
    <main className="mx-auto max-w-7xl space-y-4 px-6 py-8">
      <h1 className="h4">{title}</h1>
      <p className="text-muted-foreground">Not built yet. Design: canvas board “{canvasBoard}”.</p>
      {children}
    </main>
  );
}
