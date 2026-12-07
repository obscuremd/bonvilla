import type { CSSProperties } from "react";

/**
 * Hover label: every letter rolls up to a copy of itself (carried as a
 * text-shadow), one after another. Triggers when the nearest link, button,
 * `.btn-pill` or `.roll-host` ancestor is hovered.
 */
export default function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      {Array.from(children).map((ch, i) => (
        <span
          key={i}
          aria-hidden
          className="roll-l"
          style={{ "--i": i } as CSSProperties}
        >
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}
