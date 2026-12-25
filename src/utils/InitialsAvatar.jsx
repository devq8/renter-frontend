// Initials circle from the Warba design (the tenant circle in
// ../mullak_frontend_web/src/design/mullak/TenantsBody.dc.html and ContractsBody.dc.html), for people
// shown in lists: tenants on the tenant, contract and invoice screens.
//
// Arabic letters written next to each other join into one word ("مت"), so
// each initial is its own flex item: every letter keeps its standalone form
// and the two read as separate letters ("م ت").
import React from "react";

// First letter of the first name and of the family name (the last word),
// skipping a leading "ال" / "Al-" on the family name: "فهد المطيري" -> "ف م",
// "Fahad Al-Mutairi" -> "FM". The design's rule for the initials.
export function initialsOf(name = "") {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const first = [...words[0]][0];
  if (words.length === 1) return [first.toUpperCase()];
  const fam = words[words.length - 1].replace(/^ال(?=.{2,})/, "").replace(/^al[-\s]?(?=.{2,})/i, "");
  return [first, [...fam][0]].map((ch) => ch.toUpperCase());
}

export default function InitialsAvatar({ name = "", size = 40, square = false, style, ...rest }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: square ? 12 : 999,
        background: "var(--mkb-E3E1DC, #E3E1DC)",
        color: "var(--mkt-1C1F2A, #1C1F2A)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: Math.max(1, Math.round(size / 20)),
        overflow: "hidden",
        fontWeight: 600,
        fontSize: Math.round(size * 0.36),
        lineHeight: 1,
        letterSpacing: "0.01em",
        ...style,
      }}
      {...rest}
    >
      {initialsOf(name).map((ch, i) => (
        <span key={i}>{ch}</span>
      ))}
    </span>
  );
}
