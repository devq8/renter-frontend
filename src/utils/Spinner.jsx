// Loading spinner from the Warba design (.mk-spin in the *Body.dc.html files):
// a ring in the line colour with a navy arc. `size` defaults to the page
// loader (40px); pass 16 for the inline "Loading more…" row.
import React from "react";

function Spinner({ size = 40, label = "Loading..." }) {
  const ring = Math.max(2, Math.round(size / 10));
  return (
    <div
      role="status"
      aria-label="loading"
      style={{
        display: "inline-block",
        width: size,
        height: size,
        boxSizing: "border-box",
        borderRadius: "50%",
        border: `${ring}px solid var(--mkl-E6E2DA, #E6E2DA)`,
        borderTopColor: "var(--mkt-1C1F2A, #1C1F2A)",
        animation: "mk-spin .8s linear infinite",
      }}
    >
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {label}
      </span>
    </div>
  );
}

export default Spinner;
