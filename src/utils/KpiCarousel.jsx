// KPI cards row from the Warba design (section.kc in ../mullak_frontend_web/src/design/mullak/Main.dc.html).
//
// Desktop: the screen's own grid (the `className` it passes, e.g. "wh-stats").
// Tablet (<= 1023px): a swipe row, two cards per view, the row reaching the
// screen edges. Phone (<= 639px): one centred card with its neighbours
// peeking in. Under the row, one dot per scroll position; the active dot is
// a wide accent pill and a dot scrolls to its card.
//
// The row reaches past the page padding (--kc-bleed-t / --kc-bleed-m, 24px
// and 16px by default, the .wh-main padding); a screen with other padding
// sets those variables.
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./kpi-carousel.css";

const TABLET = "(max-width: 1023px)";
const PHONE = "(max-width: 639px)";

function useMode() {
  const read = () => {
    if (typeof window === "undefined" || !window.matchMedia) return "desktop";
    if (window.matchMedia(PHONE).matches) return "phone";
    if (window.matchMedia(TABLET).matches) return "tablet";
    return "desktop";
  };
  const [mode, setMode] = useState(read);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const lists = [window.matchMedia(TABLET), window.matchMedia(PHONE)];
    const sync = () => setMode(read());
    lists.forEach((l) => (l.addEventListener ? l.addEventListener("change", sync) : l.addListener(sync)));
    return () => lists.forEach((l) => (l.removeEventListener ? l.removeEventListener("change", sync) : l.removeListener(sync)));
  }, []);
  return mode;
}

export default function KpiCarousel({ className = "", tr, children, ...rest }) {
  const mode = useMode();
  const row = useRef(null);
  const [active, setActive] = useState(0);
  const cards = React.Children.toArray(children).filter(Boolean);
  const perView = mode === "tablet" ? 2 : 1;
  const dots = mode === "desktop" ? 0 : Math.max(1, cards.length - perView + 1);

  // Which card leads the row. scrollLeft is negative in RTL, hence abs().
  const onScroll = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const first = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = (first ? first.offsetWidth : el.clientWidth) + gap || 1;
    setActive(Math.round(Math.abs(el.scrollLeft) / step));
  }, []);

  useEffect(() => setActive(0), [mode]);

  const go = (i) => {
    const card = row.current && row.current.children[i];
    if (card && card.scrollIntoView)
      card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: mode === "phone" ? "center" : "start" });
  };

  const current = Math.min(active, Math.max(0, dots - 1));
  return (
    <>
      <div ref={row} className={`${className} kc`} onScroll={dots ? onScroll : undefined} {...rest}>
        {children}
      </div>
      {dots > 1 && (
        <div className="kc-dots">
          {Array.from({ length: dots }, (_, i) => (
            <button
              key={i}
              type="button"
              className="kc-dot"
              data-on={i === current ? "true" : "false"}
              aria-label={tr ? tr(`عرض البطاقة ${i + 1}`, `Show card ${i + 1}`) : `Show card ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}
