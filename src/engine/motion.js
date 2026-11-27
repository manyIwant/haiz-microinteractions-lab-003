/**
 * HAIZ Lab 003 · Unified Continuous Motion Physics Kernel
 *
 * Rest (0.0) -> Hover (0.62) -> Press (0.44) -> Active (1.0) share ONE continuous spring
 * trajectory (`morph`), coupled with an underdamped directional velocity impulse (`kinetic`)
 * and symmetrical neighbor tilt (`sympathy`). Interruptions and rapid reversals never jump
 * or reset velocity — momentum smoothly bends and decays cleanly to zero.
 */

export const SPRING_PRESETS = {
  morph:     { k: 270, c: 24.5, m: 1, eps: 0.0007 },
  kinetic:   { k: 195, c: 13.5, m: 1, eps: 0.0007 },
  sympathy:  { k: 220, c: 22,   m: 1, eps: 0.0007 },
  halo:      { k: 310, c: 29,   m: 1, eps: 0.08   },
  camera:    { k: 120, c: 22,   m: 1, eps: 0.0005 },
  reveal:    { k: 145, c: 23,   m: 1, eps: 0.0005 },
};

export function createVelocityTracker() {
  let lastX = null;
  let lastY = null;
  let lastT = 0;
  let vx = 0;
  let vy = 0;
  return {
    sample(x, y, now = performance.now()) {
      if (lastX !== null) {
        const dt = Math.max(4, Math.min(80, now - lastT));
        const instVx = (x - lastX) / dt;
        const instVy = (y - lastY) / dt;
        vx = vx * 0.42 + instVx * 0.58;
        vy = vy * 0.42 + instVy * 0.58;
      }
      lastX = x;
      lastY = y;
      lastT = now;
      return {
        vx: Math.max(-2.6, Math.min(2.6, vx)),
        vy: Math.max(-2.6, Math.min(2.6, vy)),
        speed: Math.min(3.0, Math.hypot(vx, vy)),
      };
    },
    reset() {
      lastX = null;
      lastY = null;
      vx = 0;
      vy = 0;
    },
    get vx() { return vx; },
    get vy() { return vy; },
  };
}

export function isReducedMotion() {
  return document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

export function stepSpring(s, dt) {
  if (isReducedMotion()) {
    const changed = Math.abs(s.x - s.t) > s.eps || Math.abs(s.v) > 0;
    s.x = s.t;
    s.v = 0;
    return changed;
  }
  const h = Math.min(dt, 0.04);
  const a = (-s.k * (s.x - s.t) - s.c * s.v) / s.m;
  s.v += a * h;
  s.x += s.v * h;
  if (Math.abs(s.x - s.t) < s.eps && Math.abs(s.v) < s.eps * 8) {
    s.x = s.t;
    s.v = 0;
    return false;
  }
  return true;
}

export function makeSpring(initial = 0, preset = SPRING_PRESETS.morph) {
  return { x: initial, t: initial, v: 0, ...preset };
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
