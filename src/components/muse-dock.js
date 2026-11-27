/**
 * HAIZ Lab 003 · Muse Floating Bottom Kinetic Dock (Desktop + Mobile Touch-Scrub)
 *
 * - Desktop: Hovering ANY bottom function immediately evolves its bespoke Muse × Hairline icon,
 *   glides the luminous hover capsule, tilts neighbors symmetrically, and lifts a light Muse
 *   floating preview card directly above the hovered entry. Rapid sweeps and reversals maintain
 *   continuous finite momentum.
 * - Mobile (Touch — Zero double-tap penalty!):
 *   1. Single quick tap (< 12px horizontal drag) navigates IMMEDIATELY in one tap.
 *   2. Single-gesture horizontal touch-scrub across the dock continuously morphs icons beneath
 *      your thumb with a preview capsule 52px above (never occluded), committing directly on release!
 */

import { NAV_ITEMS } from "../data/homologous-studies.js";
import { mountMuseV3Icon } from "../engine/muse-icons-v3.js";
import { createVelocityTracker, makeSpring, stepSpring, SPRING_PRESETS, clamp } from "../engine/motion.js";

export function mountMuseDock({ dockEl, onSelect }) {
  const vel = createVelocityTracker();
  const icons = new Map();
  const btns = new Map();

  dockEl.innerHTML = `
    <div class="m3-dock-inner" data-dock-inner>
      <div class="m3-dock-halo" data-dock-halo aria-hidden="true"></div>
      <div class="m3-dock-tip" data-dock-tip role="tooltip">
        <strong data-tip-t></strong>
        <span data-tip-s></span>
      </div>
      <div class="m3-dock-items" data-dock-items></div>
    </div>
  `;

  const innerEl = dockEl.querySelector("[data-dock-inner]");
  const haloEl = dockEl.querySelector("[data-dock-halo]");
  const tipEl = dockEl.querySelector("[data-dock-tip]");
  const tipT = dockEl.querySelector("[data-tip-t]");
  const tipS = dockEl.querySelector("[data-tip-s]");
  const itemsEl = dockEl.querySelector("[data-dock-items]");

  const haloX = makeSpring(0, SPRING_PRESETS.halo);
  const haloW = makeSpring(68, SPRING_PRESETS.halo);
  const tipX = makeSpring(0, SPRING_PRESETS.halo);

  let rafId = 0, lastT = 0;
  function stepDock(now) {
    rafId = 0;
    const dt = lastT ? Math.min(0.04, (now - lastT) / 1000) : 0.016;
    lastT = now;
    const m1 = stepSpring(haloX, dt);
    const m2 = stepSpring(haloW, dt);
    const m3 = stepSpring(tipX, dt);
    haloEl.style.transform = `translate3d(${haloX.x.toFixed(1)}px, 0, 0)`;
    haloEl.style.width = `${haloW.x.toFixed(1)}px`;
    tipEl.style.transform = `translate3d(${tipX.x.toFixed(1)}px, 0, 0) translateX(-50%)`;
    if (m1 || m2 || m3) rafId = requestAnimationFrame(stepDock);
  }
  function wakeDock() {
    if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(stepDock); }
  }

  function updateNeighbors(centerIdx, dir) {
    NAV_ITEMS.forEach((it, idx) => {
      const c = icons.get(it.id);
      if (!c) return;
      if (centerIdx < 0 || idx === centerIdx) c.setSympathy(0);
      else if (Math.abs(idx - centerIdx) === 1) c.setSympathy((idx - centerIdx) * 0.28 * (dir >= 0 ? 1 : -1));
      else c.setSympathy(0);
    });
  }

  function showFor(id, showTip = true) {
    const btn = btns.get(id);
    const meta = NAV_ITEMS.find((x) => x.id === id);
    if (!btn || !meta) return;
    const ir = innerEl.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const xL = r.left - ir.left;
    let xC = xL + r.width / 2;

    if (showTip) {
      tipT.textContent = meta.label;
      tipS.textContent = meta.sub;
      const tw = tipEl.offsetWidth || 196;
      const pad = Math.min(ir.width / 2, tw / 2 + 8);
      xC = clamp(xC, pad, Math.max(pad, ir.width - pad));
      tipEl.classList.add("is-show");
    }

    if (!haloEl.classList.contains("is-show")) {
      haloX.x = xL;
      haloW.x = r.width;
      tipX.x = xC;
    }
    haloX.t = xL;
    haloW.t = r.width;
    tipX.t = xC;
    haloEl.classList.add("is-show");
    wakeDock();
  }

  function clearFeedback() {
    haloEl.classList.remove("is-show");
    tipEl.classList.remove("is-show");
    updateNeighbors(-1, 1);
  }

  let touchScrubCommitted = false;

  NAV_ITEMS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.className = "m3-dock-btn";
    btn.dataset.id = item.id;
    btn.setAttribute("aria-label", `${item.label} · ${item.sub}`);
    btn.innerHTML = `<span class="m3-dock-ic"></span><span class="m3-dock-lbl">${item.short}</span>`;
    itemsEl.appendChild(btn);
    btns.set(item.id, btn);

    const ctrl = mountMuseV3Icon(btn.querySelector(".m3-dock-ic"), item.id, { size: 24 });
    icons.set(item.id, ctrl);

    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      const v = vel.sample(e.clientX, e.clientY);
      const dirVel = Math.abs(v.vx) > 0.04 ? v.vx * 1.6 : 1.0;
      ctrl.setHover(true, dirVel);
      updateNeighbors(idx, dirVel);
      showFor(item.id, true);
    });

    btn.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setHover(false, vel.vx);
      ctrl.setPress(false);
    });

    btn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setPress(true);
    });

    btn.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setPress(false);
    });

    btn.addEventListener("click", (e) => {
      if (touchScrubCommitted) {
        touchScrubCommitted = false;
        e.preventDefault();
        return;
      }
      tipEl.classList.remove("is-show");
      onSelect(item.id);
    });
  });

  innerEl.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") vel.sample(e.clientX, e.clientY);
  });
  innerEl.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") return;
    vel.reset();
    clearFeedback();
  });

  // ==================== MOBILE SINGLE-GESTURE MAGNETIC TOUCH SCRUB ====================
  let touchActive = false;
  let startX = 0;
  let moved = false;
  let scrubbedId = null;

  function itemAtX(x) {
    for (const item of NAV_ITEMS) {
      const r = btns.get(item.id).getBoundingClientRect();
      if (x >= r.left && x <= r.right) return item.id;
    }
    return null;
  }

  itemsEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    touchActive = true;
    startX = e.clientX;
    moved = false;
    const hit = itemAtX(e.clientX);
    scrubbedId = hit;
    if (hit) {
      icons.get(hit)?.setPress(true);
      icons.get(hit)?.setHover(true, 1.0);
      showFor(hit, true);
    }
  });

  itemsEl.addEventListener("pointermove", (e) => {
    if (!touchActive || e.pointerType !== "touch") return;
    if (Math.abs(e.clientX - startX) > 12) moved = true;
    const v = vel.sample(e.clientX, e.clientY);
    const hit = itemAtX(e.clientX);
    if (hit && hit !== scrubbedId) {
      if (scrubbedId) {
        icons.get(scrubbedId)?.setHover(false, v.vx);
        icons.get(scrubbedId)?.setPress(false);
      }
      scrubbedId = hit;
      const idx = NAV_ITEMS.findIndex((it) => it.id === hit);
      icons.get(hit)?.setHover(true, v.vx * 1.5 || 1.0);
      updateNeighbors(idx, v.vx || 1.0);
      showFor(hit, true);
    }
  });

  const endTouch = (e) => {
    if (!touchActive || e.pointerType !== "touch") return;
    touchActive = false;
    const finalId = scrubbedId;
    if (finalId) {
      icons.get(finalId)?.setPress(false);
      icons.get(finalId)?.setHover(false, 0);
    }
    scrubbedId = null;
    clearFeedback();
    if (moved && finalId) {
      touchScrubCommitted = true;
      onSelect(finalId);
    }
  };
  itemsEl.addEventListener("pointerup", endTouch);
  itemsEl.addEventListener("pointercancel", endTouch);

  return {
    syncActive(activeId) {
      NAV_ITEMS.forEach((it) => {
        const active = it.id === activeId;
        btns.get(it.id)?.classList.toggle("is-active", active);
        icons.get(it.id)?.setActive(active);
      });
    },
    getIconController: (id) => icons.get(id),
  };
}
