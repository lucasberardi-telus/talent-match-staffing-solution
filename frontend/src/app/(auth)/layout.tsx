import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageSelect } from "@/components/language-select/LanguageSelect";

/** Decorative rings on the hero panel, as in canvas board "1.1 Sign in". */
function HeroRings() {
  return (
    <svg
      aria-hidden="true"
      width="520"
      height="520"
      viewBox="0 0 520 520"
      className="absolute -top-[60px] -right-[120px]"
    >
      <ellipse
        cx="260"
        cy="260"
        rx="240"
        ry="120"
        fill="none"
        stroke="var(--td-verbena)"
        strokeOpacity="0.5"
        strokeWidth="2"
        transform="rotate(-24 260 260)"
      />
      <ellipse
        cx="260"
        cy="260"
        rx="200"
        ry="90"
        fill="none"
        stroke="var(--td-telus-green)"
        strokeWidth="2"
        transform="rotate(-24 260 260)"
      />
      <circle cx="78" cy="336" r="14" fill="var(--td-telus-green)" />
    </svg>
  );
}

/** Logo mark plus "Talent Match". Colour comes from the text colour. */
function Wordmark({ className }: { className: string }) {
  return (
    <div className={`items-center gap-3 ${className}`}>
      <BrandMark size={40} />
      <span className="font-heading text-[32px] font-medium tracking-tight">Talent Match</span>
    </div>
  );
}

/**
 * Sign-in and register.
 * Desktop (md and up): purple hero on the left, form on the right.
 * Phone: the purple hero fills the screen as background, a white logo sits at the
 * top left, the form is a white card, and the language picker sits at the bottom right.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center overflow-hidden bg-telus-purple p-4 text-foreground md:flex-row md:items-stretch md:bg-background md:p-0">
      <section className="absolute inset-0 overflow-hidden bg-telus-purple md:relative md:inset-auto md:flex md:flex-1 md:flex-col md:justify-end md:p-12">
        <HeroRings />
        <p className="relative hidden max-w-[420px] font-heading text-[40px] leading-[1.1] tracking-tight text-white md:block">
          Who is free and what is needed, in one view
        </p>
      </section>

      {/* Phone only: white logo at the top left of the screen. */}
      <Wordmark className="relative flex self-start text-white md:hidden" />

      {/* Phone: centres the card in the remaining space. Desktop: this wrapper disappears. */}
      <div className="relative my-auto flex w-full max-w-md flex-col py-6 md:contents">
        <section className="relative flex w-full flex-col rounded-2xl bg-white p-6 shadow-[0_12px_48px_rgb(0_0_0/0.35)] md:max-w-none md:flex-1 md:rounded-none md:bg-transparent md:shadow-none">
          <div className="hidden justify-end md:flex">
            <LanguageSelect />
          </div>

          <main className="flex flex-auto items-center justify-center md:py-6">
            <div className="flex w-full max-w-[400px] flex-col gap-6">
              <Wordmark className="hidden text-telus-purple md:flex" />
              {children}
            </div>
          </main>
        </section>
      </div>

      <div className="relative mt-4 self-end md:hidden">
        <LanguageSelect tone="purple" />
      </div>
    </div>
  );
}
