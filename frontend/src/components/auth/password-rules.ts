export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

// Shown on the register form. Not a security policy: no auth exists yet.
export const PASSWORD_RULES: readonly PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "case", label: "Upper and lowercase", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "symbol", label: "A symbol", test: (p) => /[^A-Za-z0-9]/.test(p) },
  { id: "number", label: "A number", test: (p) => /\d/.test(p) },
];

export function meetsAllRules(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
