/** Talent Match logo mark. The ring takes the current text colour; the dot is TELUS green. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40">
      <ellipse
        cx="20"
        cy="20"
        rx="17"
        ry="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        transform="rotate(-28 20 20)"
      />
      <circle cx="31" cy="11" r="4" className="fill-telus-green" />
    </svg>
  );
}
