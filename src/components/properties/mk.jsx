// Warba pieces shared by the properties list and the property details page:
// the design's stroke icons and its KPI cards (the navy "skyline" card and the
// white cards). Design: ../mullak_frontend_web/src/design/mullak/PropertiesBody.dc.html and
// PropertyDetailsBody.dc.html. Styles in mk.css.
import React, { useId } from "react";
import "./mk.css";

// Icon paths from the design (24x24, stroked).
export const IC = {
  building: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18zM6 12H4a2 2 0 0 0-2 2v8h4M18 9h2a2 2 0 0 1 2 2v11h-4M10 6h4M10 10h4M10 14h4M10 18h4",
  receipt: "M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2zM8 8h8M8 12h8M8 16h5",
  chart: "M3 3v18h18M8 17v-4M13 17V8M18 17v-7",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  addCircle: "M12 8v8M8 12h8M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
  upload: "M16 16l-4-4-4 4M12 12v9M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3",
  trash: "M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6",
  archive: "M3 4h18v5H3zM5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2",
  person: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  people: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  briefcase: "M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20",
  home: "M3 10.5L12 3l9 7.5M5 9v12h14V9M10 21v-6h4v6",
  factory: "M3 20.5V10.5l5 3v-3l5 3v-3l5 3V4.5h3v16H3zM7 17h2M11 17h2M15 17h2",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  check: "M20 6L9 17l-5-5",
  close: "M18 6L6 18M6 6l12 12",
  caret: "M6 9l6 6 6-6",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
};

export function MkIcon({ d, size = 20, sw = 2, style, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={{ display: "block", flexShrink: 0, ...style }}
    >
      <path d={IC[d] || d} />
    </svg>
  );
}

// Breadcrumb chevron, pointing along the reading direction.
export const Chevron = ({ en }) => <MkIcon d={en ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} size={15} />;

// Warba chevron pattern drawn in the corner of navy panels.
export function Skyline({ className = "mk-sky" }) {
  const id = `mksky${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg aria-hidden="true" className={className} data-chev>
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M24 4 L42 22 L35 29 L24 18 L13 29 L6 22 Z" fill="#BD9A5F" />
          <path d="M24 30 L31 37 L24 44 L17 37 Z" fill="#BD9A5F" />
        </pattern>
        {/* Fades in from the text side, as in the Warba design. */}
        <linearGradient id={id + "g"} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={id + "m"}>
          <rect width="100%" height="100%" fill={`url(#${id + "g"})`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id + "m"})`} opacity="0.16" />
    </svg>
  );
}

// The navy KPI card (first card of a KPI row): gold amount, Warba chevron pattern.
export function KpiNavy({ label, value, unit, delta, icon = "receipt" }) {
  return (
    <div className="mk-kpi navy">
      <Skyline />
      <div className="mk-kpi-h">
        <span className="mk-kpi-l">{label}</span>
        <span className="mk-kpi-ic">
          <MkIcon d={icon} />
        </span>
      </div>
      <div className="mk-kpi-v">
        <span className="num" dir="ltr">
          {value}
        </span>
        {unit && <span className="u">{unit}</span>}
      </div>
      {delta != null && <div className="mk-kpi-d num">{delta}</div>}
    </div>
  );
}

// A white KPI card. tone colours the line under the figure:
// "success" | "error" | "warning" | "neutral".
export function Kpi({ label, value, unit, extra, delta, tone = "neutral", icon }) {
  return (
    <div className="mk-kpi">
      <div className="mk-kpi-h">
        <span className="mk-kpi-l">{label}</span>
        <span className="mk-kpi-ic">
          <MkIcon d={icon} />
        </span>
      </div>
      <div className="mk-kpi-v">
        <span className="num" dir="ltr">
          {value}
        </span>
        {unit && <span className="u">{unit}</span>}
        {extra && <span className="x num">{extra}</span>}
      </div>
      {delta != null && <div className={`mk-kpi-d num ${tone}`}>{delta}</div>}
    </div>
  );
}

// An amount in the design's format: "KD 1,200.000" in English,
// "1,200.000 د.ك" in Arabic. The figure keeps its LTR digits.
export function Amount({ value, en, className, style }) {
  return (
    <span className={className ? `num ${className}` : "num"} style={{ whiteSpace: "nowrap", ...style }}>
      {en ? "KD " : null}
      <span dir="ltr">{value}</span>
      {en ? null : " د.ك"}
    </span>
  );
}
