/**
 * HAIZ Lab 003 · Bespoke Muse × Hairline Kinetic Icon Artworks (v3)
 *
 * Each icon is crafted as an independent miniature kinetic artwork on a 28×28 optical grid:
 *   - Generous Muse stroke elegance (1.75px exterior carbon contour + 1.15px interior drafting lines)
 *   - Single Hairline Rule 04 semantic live dot (emerald / carbon highlight, zero noisy fills)
 *   - Unified 4-state continuous physics trajectory: Rest(0) -> Hover(0.62) -> Press(0.44) -> Active(1.0)
 *   - Directional velocity impulse (`kinetic`) + adjacent neighbor coupling (`sympathy`)
 *   - True bespoke geometry per icon:
 *       1. architecture : 1923 一号教学楼 pitched portico -> axonometric lift + window draw-in
 *       2. terminalia   : 3-tier asymmetrical pagoda Terminalia canopy -> sequential breeze unfurl + water ripple
 *       3. apparatus    : 50Hz ticker cart + pulley + weight -> kinematic wheel roll + live tape dot stamp
 *       4. gallery      : Muse 4-primitive compass jewel -> staggered individual axial flip & orbital expand
 *       5. compare      : Twin-plate caliper aperture -> sliding drafting blade + expanding hatching mask
 *       6. search       : Muse iconic 45° diagonal coin-axis flip loupe + gliding optical lens glint
 *
 * Also exports `mountLab001Icon` and `mountLab002Icon` for authentic live 3-generation comparison!
 */

import { makeSpring, stepSpring, SPRING_PRESETS, clamp } from "./motion.js";

const SVG_NS = "http://www.w3.org/2000/svg";
function el(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

const activeControllers = new Set();
let rafId = 0;
let lastTime = 0;

function tickAll(now) {
  rafId = 0;
  const dt = lastTime ? Math.min(0.04, (now - lastTime) / 1000) : 0.016;
  lastTime = now;
  let any = false;
  for (const c of activeControllers) {
    if (c._step(dt)) any = true;
  }
  if (any) rafId = requestAnimationFrame(tickAll);
}

function wakeLoop() {
  if (!rafId) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(tickAll);
  }
}

export function mountMuseV3Icon(host, kind, { size = 24 } = {}) {
  host.innerHTML = "";
  const svg = el("svg", {
    viewBox: "0 0 28 28",
    width: size,
    height: size,
    class: "m3-icon",
    "aria-hidden": "true",
  }, host);

  const root = el("g", { class: "m3-root" }, svg);
  const parts = {};

  // ==================== 1. ARCHITECTURE: 1923 一号教学楼 PORTICO ====================
  if (kind === "architecture") {
    parts.plinth = el("path", { d: "M4.5 22.5 H23.5", class: "m3-base" }, root);
    parts.wings = el("path", { d: "M6.5 22.5 V13.5 H10.2 M21.5 22.5 V13.5 H17.8", class: "m3-sec" }, root);
    parts.winL = el("path", { d: "M8.3 16.5 V19.5", class: "m3-fine", "stroke-dasharray": "4", "stroke-dashoffset": "4" }, root);
    parts.winR = el("path", { d: "M19.7 16.5 V19.5", class: "m3-fine", "stroke-dasharray": "4", "stroke-dashoffset": "4" }, root);
    parts.body = el("path", { d: "M10.2 22.5 V11.8 H17.8 V22.5", class: "m3-pri" }, root);
    parts.arch = el("path", { d: "M12.5 22.5 V18.3 A1.5 1.5 0 0 1 15.5 18.3 V22.5", class: "m3-sec" }, root);
    parts.roofGrp = el("g", {}, root);
    parts.eaveLo = el("path", { d: "M8.4 11.8 L14 8.2 L19.6 11.8", class: "m3-pri" }, parts.roofGrp);
    parts.eaveHi = el("path", { d: "M10.8 8.3 L14 5.9 L17.2 8.3", class: "m3-sec" }, parts.roofGrp);
    parts.dot = el("circle", { cx: 14, cy: 14.7, r: 1.25, class: "m3-dot" }, root);
  }

  // ==================== 2. TERMINALIA: 3-TIER PAGODA 百年榄仁树 ====================
  else if (kind === "terminalia") {
    parts.water = el("path", { d: "M7.5 23.2 Q14 24.3 20.5 23.2", class: "m3-fine" }, root);
    parts.trunk = el("path", { d: "M12.2 21.8 C13.1 19.6 13.5 16.8 14 11.2 C14.5 16.8 14.9 19.6 15.8 21.8", class: "m3-pri" }, root);
    // 3 asymmetrical horizontal Terminalia pagoda tiers!
    parts.tier1 = el("path", { d: "M5.2 15.6 C7.6 13.5 11.2 13.2 14 13.7 C16.9 13.2 20.4 13.7 22.8 15.4", class: "m3-pri" }, root);
    parts.tier2 = el("path", { d: "M6.8 11.5 C9.2 9.4 11.8 9.2 14 9.7 C16.4 9.2 19.2 9.6 21.4 11.3", class: "m3-pri" }, root);
    parts.tier3 = el("path", { d: "M9.6 7.8 C11.2 6.0 16.8 6.0 18.4 7.8", class: "m3-sec" }, root);
    parts.dot = el("circle", { cx: 14, cy: 13.8, r: 1.3, class: "m3-dot" }, root);
  }

  // ==================== 3. APPARATUS: 50Hz TICKER CART & PULLEY ====================
  else if (kind === "apparatus") {
    parts.rail = el("path", { d: "M4.5 18.8 H22.2", class: "m3-base" }, root);
    parts.pulley = el("circle", { cx: 22.6, cy: 18.4, r: 1.7, class: "m3-sec" }, root);
    parts.cord = el("path", { d: "M15.8 15.5 H22.6 V22.5", class: "m3-fine" }, root);
    parts.weight = el("rect", { x: 21.3, y: 21.4, width: 2.6, height: 2.8, rx: 0.7, class: "m3-pri" }, root);
    // Stamped ticker dots behind cart
    parts.tDots = [0, 1, 2].map((i) =>
      el("circle", { cx: 6.2 + i * 2.2, cy: 17.1, r: 0.85, class: "m3-tDot" }, root)
    );
    parts.cartGrp = el("g", {}, root);
    parts.cartBody = el("rect", { x: 8.6, y: 11.5, width: 7.4, height: 4.4, rx: 1.3, class: "m3-pri" }, parts.cartGrp);
    parts.w1 = el("g", {}, parts.cartGrp);
    el("circle", { cx: 10.4, cy: 17.2, r: 1.45, class: "m3-pri" }, parts.w1);
    el("path", { d: "M10.4 15.9 V18.5", class: "m3-fine" }, parts.w1);
    parts.w2 = el("g", {}, parts.cartGrp);
    el("circle", { cx: 14.2, cy: 17.2, r: 1.45, class: "m3-pri" }, parts.w2);
    el("path", { d: "M14.2 15.9 V18.5", class: "m3-fine" }, parts.w2);
    parts.dot = el("circle", { cx: 12.3, cy: 13.7, r: 1.15, class: "m3-dot" }, parts.cartGrp);
  }

  // ==================== 4. GALLERY: MUSE 4-PRIMITIVE JEWEL ====================
  else if (kind === "gallery") {
    parts.tl = el("circle", { cx: 9.8, cy: 9.8, r: 3.1, class: "m3-pri" }, root);
    parts.tr = el("rect", { x: 15.1, y: 6.7, width: 6.2, height: 6.2, rx: 1.8, class: "m3-pri" }, root);
    parts.bl = el("path", { d: "M9.8 14.9 L13.1 18.2 L9.8 21.5 L6.5 18.2 Z", class: "m3-pri" }, root);
    parts.br = el("path", { d: "M15.4 21.2 V17.9 A2.8 2.8 0 0 1 21.0 17.9 V21.2 Z", class: "m3-sec" }, root);
    parts.dot = el("circle", { cx: 14, cy: 14, r: 1.25, class: "m3-dot" }, root);
  }

  // ==================== 5. COMPARE: TWIN-PLATE CALIPER APERTURE ====================
  else if (kind === "compare") {
    const clipId = `cmp-clip-${Math.random().toString(36).slice(2, 8)}`;
    const defs = el("defs", {}, svg);
    const cp = el("clipPath", { id: clipId }, defs);
    parts.clipRect = el("rect", { x: 14, y: 5, width: 10, height: 18 }, cp);

    parts.frame = el("rect", { x: 5.2, y: 6.2, width: 17.6, height: 15.6, rx: 3.4, class: "m3-pri" }, root);
    parts.hatchGrp = el("g", { "clip-path": `url(#${clipId})` }, root);
    el("path", { d: "M12 6 L22 16 M15.5 6 L23 13.5 M9 8.5 L20.5 20 M10.5 14 L17.5 21", class: "m3-fine" }, parts.hatchGrp);
    parts.blade = el("path", { d: "M14 4.2 V23.8", class: "m3-pri" }, root);
    parts.dot = el("circle", { cx: 14, cy: 14, r: 1.5, class: "m3-dot" }, root);
  }

  // ==================== 6. SEARCH: MUSE 45° COIN-FLIP LOUPE ====================
  else {
    parts.flipGrp = el("g", {}, root);
    parts.lens = el("circle", { cx: 12.6, cy: 12.6, r: 6.1, class: "m3-pri" }, parts.flipGrp);
    parts.glint = el("path", { d: "M9.8 11.4 A3.2 3.2 0 0 1 13.6 9.3", class: "m3-fine" }, parts.flipGrp);
    parts.stem = el("path", { d: "M17.3 17.3 L22.2 22.2", class: "m3-pri" }, parts.flipGrp);
    parts.dot = el("circle", { cx: 12.6, cy: 12.6, r: 1.25, class: "m3-dot" }, parts.flipGrp);
  }

  const morph = makeSpring(0, SPRING_PRESETS.morph);
  const kinetic = makeSpring(0, SPRING_PRESETS.kinetic);
  const sympathy = makeSpring(0, SPRING_PRESETS.sympathy);

  const state = { hovered: false, pressed: false, active: false };

  function syncTarget() {
    if (state.pressed) morph.t = state.active ? 0.78 : 0.44;
    else if (state.active) morph.t = 1.0;
    else if (state.hovered) morph.t = 0.62;
    else morph.t = 0.0;
    wakeLoop();
  }

  function render() {
    const m = clamp(morph.x, -0.25, 1.35);
    const k = clamp(kinetic.x, -1.6, 1.6);
    const s = clamp(sympathy.x, -0.8, 0.8);
    const activeGlow = clamp((m - 0.35) / 0.65, 0, 1);

    // Subtle whole-icon poise & neighbor sympathy tilt
    root.setAttribute(
      "transform",
      `translate(14 14) translate(${(s * 1.4).toFixed(2)} ${(s * 0.4).toFixed(2)}) rotate(${(s * 5.5 + k * 2.2).toFixed(2)}) scale(${(1 + m * 0.035 - (state.pressed ? 0.05 : 0)).toFixed(3)}) translate(-14 -14)`
    );

    if (kind === "architecture") {
      const roofLift = -m * 1.65;
      const roofTilt = k * 4.5;
      parts.roofGrp.setAttribute("transform", `translate(0 ${roofLift.toFixed(2)}) rotate(${roofTilt.toFixed(2)} 14 10)`);
      parts.eaveHi.setAttribute("transform", `translate(0 ${(-m * 0.8).toFixed(2)})`);
      parts.body.setAttribute("transform", `translate(14 22.5) scale(${(1 + m * 0.04).toFixed(3)} ${(1 + m * 0.05).toFixed(3)}) translate(-14 -22.5)`);
      const dashOff = (4 * (1 - clamp(m * 1.35, 0, 1))).toFixed(2);
      parts.winL.setAttribute("stroke-dashoffset", dashOff);
      parts.winR.setAttribute("stroke-dashoffset", dashOff);
      parts.dot.setAttribute("r", (0.9 + activeGlow * 0.65).toFixed(2));
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }

    else if (kind === "terminalia") {
      // Staggered canopy breath from lower to upper tier + directional tropical breeze sway!
      const b1 = clamp(m * 1.25, 0, 1.15);
      const b2 = clamp((m - 0.12) * 1.35, 0, 1.15);
      const b3 = clamp((m - 0.26) * 1.45, 0, 1.15);
      parts.tier1.setAttribute("transform", `translate(${(k * 1.1).toFixed(2)} ${(-b1 * 0.65).toFixed(2)}) rotate(${(k * 4.2).toFixed(2)} 14 15) scale(${(1 + b1 * 0.065).toFixed(3)} 1) translate(${(-14 * b1 * 0.065).toFixed(2)} 0)`);
      parts.tier2.setAttribute("transform", `translate(${(k * 1.55).toFixed(2)} ${(-b2 * 1.15).toFixed(2)}) rotate(${(k * 5.8).toFixed(2)} 14 11) scale(${(1 + b2 * 0.08).toFixed(3)} 1) translate(${(-14 * b2 * 0.08).toFixed(2)} 0)`);
      parts.tier3.setAttribute("transform", `translate(${(k * 1.9).toFixed(2)} ${(-b3 * 1.55).toFixed(2)}) rotate(${(k * 6.5).toFixed(2)} 14 7.5)`);
      parts.water.setAttribute("transform", `translate(14 23.4) scale(${(0.84 + m * 0.28).toFixed(3)} 1) translate(-14 -23.4)`);
      parts.water.setAttribute("opacity", (0.35 + m * 0.55).toFixed(2));
      parts.dot.setAttribute("r", (0.85 + activeGlow * 0.7).toFixed(2));
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }

    else if (kind === "apparatus") {
      const dx = m * 2.8 + k * 1.2;
      const wheelDeg = dx * 38; // true kinematic roll θ = Δx / r!
      parts.cartGrp.setAttribute("transform", `translate(${dx.toFixed(2)} 0)`);
      parts.w1.setAttribute("transform", `rotate(${wheelDeg.toFixed(1)} 10.4 17.2)`);
      parts.w2.setAttribute("transform", `rotate(${wheelDeg.toFixed(1)} 14.2 17.2)`);
      const drop = clamp(dx * 0.65, -0.8, 2.4);
      parts.weight.setAttribute("transform", `translate(0 ${drop.toFixed(2)})`);
      parts.cord.setAttribute("d", `M${(15.8 + dx).toFixed(2)} 15.5 H22.6 V${(22.2 + drop).toFixed(2)}`);
      parts.tDots.forEach((d, idx) => {
        const show = clamp((m - idx * 0.16) * 2.6, 0, 1);
        d.setAttribute("opacity", show.toFixed(2));
        d.setAttribute("r", (0.45 + show * 0.45).toFixed(2));
      });
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }

    else if (kind === "gallery") {
      // Muse 4-primitive staggered axial flip + micro orbital breathe!
      const s0 = clamp(m * 1.35, 0, 1.15);
      const s1 = clamp((m - 0.10) * 1.4, 0, 1.15);
      const s2 = clamp((m - 0.20) * 1.45, 0, 1.15);
      const s3 = clamp((m - 0.30) * 1.5, 0, 1.15);
      const exp = m * 0.9;
      const flip0 = Math.max(0.24, Math.abs(Math.cos(s0 * Math.PI * 0.42 + k * 0.5)));
      const flip1 = Math.max(0.24, Math.abs(Math.cos(s1 * Math.PI * 0.42 - k * 0.45)));
      parts.tl.setAttribute("transform", `translate(${(-exp).toFixed(2)} ${(-exp).toFixed(2)}) translate(9.8 9.8) scale(${flip0.toFixed(3)} 1) translate(-9.8 -9.8)`);
      parts.tr.setAttribute("transform", `translate(${exp.toFixed(2)} ${(-exp).toFixed(2)}) rotate(${(s1 * 45 + k * 18).toFixed(1)} 18.2 9.8)`);
      parts.bl.setAttribute("transform", `translate(${(-exp).toFixed(2)} ${exp.toFixed(2)}) rotate(${(-s2 * 45 + k * 14).toFixed(1)} 9.8 18.2)`);
      parts.br.setAttribute("transform", `translate(${exp.toFixed(2)} ${exp.toFixed(2)}) translate(18.2 18.4) scale(1 ${flip1.toFixed(3)}) translate(-18.2 -18.4)`);
      parts.dot.setAttribute("r", (0.65 + activeGlow * 0.85).toFixed(2));
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }

    else if (kind === "compare") {
      const bx = clamp(14 + (m - 0.35) * 4.2 + k * 2.2, 8.8, 19.2);
      parts.blade.setAttribute("d", `M${bx.toFixed(2)} 4.2 V23.8`);
      parts.clipRect.setAttribute("x", bx.toFixed(2));
      parts.clipRect.setAttribute("width", Math.max(0, 23 - bx).toFixed(2));
      parts.dot.setAttribute("cx", bx.toFixed(2));
      parts.dot.setAttribute("r", (1.2 + activeGlow * 0.45).toFixed(2));
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }

    else {
      // Muse signature 45° diagonal coin-axis flip!
      const angle = clamp(m * 0.72 + Math.abs(k) * 0.32, 0, 1.15);
      const sx = Math.max(0.28, Math.abs(Math.cos(angle * Math.PI * 0.62)));
      const tilt = k * 8.5;
      parts.flipGrp.setAttribute("transform", `translate(14 14) rotate(-45) scale(${sx.toFixed(3)} 1) rotate(${(45 + tilt).toFixed(1)}) translate(-14 -14)`);
      parts.glint.setAttribute("opacity", (0.35 + m * 0.65).toFixed(2));
      parts.dot.setAttribute("r", (0.7 + activeGlow * 0.75).toFixed(2));
      parts.dot.classList.toggle("is-lit", m > 0.42);
    }
  }

  const ctrl = {
    kind,
    _step(dt) {
      let moving = false;
      if (stepSpring(morph, dt)) moving = true;
      if (stepSpring(kinetic, dt)) moving = true;
      if (stepSpring(sympathy, dt)) moving = true;
      render();
      return moving;
    },
    setHover(on, vel = 0) {
      state.hovered = Boolean(on);
      if (on) {
        kinetic.v += clamp(vel * 4.4 || 2.8, -8.5, 8.5);
      } else if (Math.abs(vel) > 0.08) {
        kinetic.v += clamp(vel * 2.1, -4.5, 4.5);
      }
      syncTarget();
    },
    setPress(on) {
      state.pressed = Boolean(on);
      if (on) kinetic.v -= 1.6;
      syncTarget();
    },
    setActive(on) {
      const changed = state.active !== Boolean(on);
      state.active = Boolean(on);
      if (changed && on) kinetic.v += 2.6;
      syncTarget();
    },
    setSympathy(val) {
      sympathy.t = clamp(val, -0.7, 0.7);
      wakeLoop();
    },
    getMetrics() {
      return {
        morph: +morph.x.toFixed(3),
        morphTarget: +morph.t.toFixed(3),
        kinetic: +kinetic.x.toFixed(3),
        sympathy: +sympathy.x.toFixed(3),
      };
    },
    destroy() {
      activeControllers.delete(ctrl);
    },
  };

  activeControllers.add(ctrl);
  render();
  return ctrl;
}

/** Lab 001 Baseline (Static jump, no hover velocity impulse, no press continuity) */
export function mountLab001Baseline(host, kind) {
  host.innerHTML = "";
  const svg = el("svg", { viewBox: "0 0 24 24", width: 20, height: 20, class: "m1-icon", "aria-hidden": "true" }, host);
  const paths = {
    architecture: "M12 4 L20 8.5 L12 13 L4 8.5 Z M4 14.5 L12 19 L20 14.5",
    terminalia: "M12 19 V10 M7 12 A5 3.2 0 1 1 17 12",
    apparatus: "M5 16 H19 M8 10 H15 V14 H8 Z",
    gallery: "M5 5 H10 V10 H5 Z M14 5 H19 V10 H14 Z M5 14 H10 V19 H5 Z M14 14 H19 V19 H14 Z",
    compare: "M5 6 H19 V18 H5 Z M12 6 V18",
    search: "M11 11 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M15 15 L20 20",
  };
  const p = el("path", { d: paths[kind] || paths.architecture, fill: "none", stroke: "currentColor", "stroke-width": "1.4", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
  let val = 0;
  return {
    setHover(on) { val = on ? 1 : 0; p.style.transform = on ? "scale(1.08)" : "scale(1)"; p.style.transformOrigin = "12px 12px"; },
    setPress() {},
    setActive(on) { val = on ? 1 : 0; p.style.strokeWidth = on ? "1.9" : "1.4"; },
    setSympathy() {},
    getMetrics: () => ({ morph: val, kinetic: 0 }),
  };
}

/** Lab 002 Baseline (Continuous spring, simpler 22px functional glyph without bespoke sculptural choreography) */
export function mountLab002Baseline(host, kind) {
  host.innerHTML = "";
  const svg = el("svg", { viewBox: "0 0 24 24", width: 21, height: 21, class: "m2-icon", "aria-hidden": "true" }, host);
  const g = el("g", {}, svg);
  const paths = {
    architecture: "M12 4.5 L19.5 8.5 L12 12.5 L4.5 8.5 Z M5.5 14 L12 17.6 L18.5 14",
    terminalia: "M12 19.5 V11 M6.5 13 C8.5 9.5 15.5 9.5 17.5 13",
    apparatus: "M4.5 17 H19.5 M8 11 H15 V15 H8 Z",
    gallery: "M6 6 H10.5 V10.5 H6 Z M13.5 6 H18 V10.5 H13.5 Z M6 13.5 H10.5 V18 H6 Z M13.5 13.5 H18 V18 H13.5 Z",
    compare: "M5 6 H19 V18 H5 Z M12 5 V19",
    search: "M10.8 10.8 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M14.8 14.8 L19.5 19.5",
  };
  el("path", { d: paths[kind] || paths.architecture, fill: "none", stroke: "currentColor", "stroke-width": "1.55", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const morph = makeSpring(0, { k: 220, c: 24, m: 1, eps: 0.001 });
  let h = false, a = false;
  const ctrl = {
    _step(dt) {
      const m = stepSpring(morph, dt);
      g.setAttribute("transform", `translate(12 12) translate(0 ${(-morph.x * 1.4).toFixed(2)}) scale(${(1 + morph.x * 0.08).toFixed(3)}) translate(-12 -12)`);
      return m;
    },
    setHover(on) { h = on; morph.t = a ? 1 : (h ? 0.64 : 0); wakeLoop(); },
    setPress(on) { morph.t = on ? 0.46 : (a ? 1 : (h ? 0.64 : 0)); wakeLoop(); },
    setActive(on) { a = on; morph.t = a ? 1 : (h ? 0.64 : 0); wakeLoop(); },
    setSympathy() {},
    getMetrics: () => ({ morph: +morph.x.toFixed(3), kinetic: 0 }),
    destroy() { activeControllers.delete(ctrl); },
  };
  activeControllers.add(ctrl);
  return ctrl;
}
