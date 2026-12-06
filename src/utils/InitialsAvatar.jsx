// Initials circle from the Warba Design System (DS.Avatar), for people shown
// in lists: tenants on the tenant, contract and invoice screens.
//
// Arabic letters written next to each other join into one word ("مت"), so
// each initial is its own flex item: every letter keeps its standalone form
// and the two read as separate letters ("م ت").
import React from "react";

// First letter of the first name and of the family name (the last word),
// skipping a leading "ال" / "Al-" on the family name: "فهد المطيري" -> "ف م",
// "Fahad Al-Mutairi" -> "FM". The Warba design's rule (iniOf in warba/*AR.dc.html).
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
        borderRadius: square ? "var(--radius-md)" : "50%",
        background: "var(--accent-soft)",
        color: "var(--accent-press)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: Math.max(1, Math.round(size / 20)),
        overflow: "hidden",
        fontWeight: "var(--weight-bold)",
        fontSize: Math.round(size * 0.38),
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
