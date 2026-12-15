import { Check, Star } from "lucide-react";

/** Estado "completo": check desenhado + texto, em cobalt. */
export function DoneMark({ children = "Completo" }: { children?: string }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-cobalt-text">
      <Check aria-hidden className="size-4" strokeWidth={2.5} />
      {children}
    </span>
  );
}

/** Marca de objetivo dos Big 3. */
export function Big3Star({ className = "size-4" }: { className?: string }) {
  return (
    <Star
      aria-hidden
      className={`shrink-0 ${className}`}
      strokeWidth={2}
      fill="currentColor"
    />
  );
}
