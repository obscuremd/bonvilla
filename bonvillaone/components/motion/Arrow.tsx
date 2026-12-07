/** Diagonal (or downward) arrow that slides out and back in on hover of an `.arr-host`. */
export default function Arrow({
  dir = "ne",
  className = "",
}: {
  dir?: "ne" | "down" | "right";
  className?: string;
}) {
  const glyph = dir === "down" ? "↓" : dir === "right" ? "→" : "↗";
  return (
    <span aria-hidden className={`arr ${dir === "down" ? "arr--down" : ""} ${className}`}>
      <span>{glyph}</span>
      <span>{glyph}</span>
    </span>
  );
}
