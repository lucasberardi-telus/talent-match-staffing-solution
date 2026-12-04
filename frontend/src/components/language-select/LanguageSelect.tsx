"use client";

import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_LANGUAGE, LANGUAGES, type LanguageCode } from "@/lib/languages";

const TONE_CLASS = {
  // On a light background.
  light:
    "border-[var(--td-galena)] text-telus-purple hover:bg-iris hover:text-telus-purple aria-expanded:bg-iris aria-expanded:text-telus-purple",
  // On the TELUS purple background.
  purple:
    "border-white/40 text-white hover:bg-white/10 hover:text-white aria-expanded:bg-white/10 aria-expanded:text-white",
} as const;

/** Outlined language pill. Visual only: nothing reads the choice yet. */
export function LanguageSelect({ tone = "light" }: { tone?: keyof typeof TONE_CLASS }) {
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const current = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          aria-label={`Language: ${current.label}`}
          className={`h-11 gap-1.5 rounded-full bg-transparent px-3 text-sm font-bold ${TONE_CLASS[tone]}`}
        >
          <Globe aria-hidden="true" className="size-[18px]" />
          {current.label}
          <ChevronDown aria-hidden="true" className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={language}
          onValueChange={(v) => setLanguage(v as LanguageCode)}
        >
          {LANGUAGES.map((l) => (
            <DropdownMenuRadioItem key={l.value} value={l.value}>
              {l.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
