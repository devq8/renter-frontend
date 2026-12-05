(function () {
  const SZ = { d: [1440, 900, "Desktop 1440"], t: [768, 1024, "Tablet 768"], m: [375, 812, "Mobile 375"] };
  const GX = 60, GG = 160, GY = 200;
  window.buildFrames = function (ROWS) {
    const cv = document.getElementById("cv");
    const frames = [];
    let y = 0;
    ROWS.forEach((row, ri) => {
      const h = document.createElement("div"); h.className = "cv-sec"; h.style.top = y + "px";
      h.innerHTML = `<b>${row.n}</b><span>${row.t}</span>${row.d ? `<small>${row.d}</small>` : ""}`; cv.appendChild(h);
      y += 110;
      let x = 0, maxH = 0;
      ["en", "ar"].forEach((lang, gi) => {
        ["d", "t", "m"].forEach((k) => {
          const [w, hh0, lbl] = SZ[k]; const hh = (row.h && row.h[k]) || hh0;
          const el = document.createElement("div"); el.className = "fr"; el.style.left = x + "px"; el.style.top = y + "px";
          el.dataset.screenLabel = `${row.n} ${row.t} · ${lang.toUpperCase()} ${lbl}`;
          el.innerHTML = `<div class="fr-l"><b>${lang === "en" ? "English · LTR" : "العربية · RTL"}</b><span>${lbl}</span></div>`;
          const box = document.createElement("div"); box.className = "fr-b"; box.style.width = w + "px"; box.style.height = hh + "px"; el.appendChild(box); cv.appendChild(el);
          frames.push({ box, init: { ...row.init, lang } });
          x += w + GX; maxH = Math.max(maxH, hh + 50);
        });
        x += GG - GX;
      });
      y += maxH + GY;
    });
    cv.style.height = y + "px";
    const queue = []; let busy = false;
    const pump = () => { if (busy || !queue.length) return; busy = true; const f = queue.shift(); ReactDOM.createRoot(f.box).render(React.createElement(window.TenantApp, { init: f.init })); setTimeout(() => { busy = false; pump(); }, 40); };
    const ready = () => {
      if (!window.TenantApp) return setTimeout(ready, 100);
      frames.forEach((f) => queue.push(f)); pump();
    };
    ready();
  };
})();
