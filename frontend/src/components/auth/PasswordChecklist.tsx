import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "./password-rules";

/** Box with the password rules, two per row, each ticked once the password meets it. */
export function PasswordChecklist({ id, password }: { id: string; password: string }) {
  return (
    <ul
      id={id}
      aria-label="Password requirements"
      className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border bg-secondary/60 p-3 text-xs"
    >
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.id}
            className={`flex items-center gap-1.5 ${met ? "font-medium text-forest" : "text-muted-foreground"}`}
          >
            {met ? (
              <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />
            ) : (
              <Circle aria-hidden="true" className="size-3.5 shrink-0" />
            )}
            {rule.label}
            <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
