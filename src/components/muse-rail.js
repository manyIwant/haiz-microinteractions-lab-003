/**
 * HAIZ Lab 003 · Muse-Grade Left Navigation Rail
 *
 * Designed directly from the Muse screen recording's calm architectural restraint:
 * - Generous 68px pure canvas rail with 40×40 circular gliding hover halo
 * - Feather-light floating context card (zero harsh black tooltips, soft ambient lift)
 * - Continuous hover -> press -> active physical icon evolution + neighbor sympathy coupling
 * - Rapid sweep & mid-flight reversal safe via velocity tracker + continuous springs
 */

import { NAV_ITEMS } from "../data/homologous-studies.js";
import { mountMuseV3Icon } from "../engine/muse-icons-v3.js";
import { createVelocityTracker, makeSpring, stepSpring, SPRING_PRESETS } from "../engine/motion.js";

export function mountMuseRail({ railEl, onSelect, onOpenSearch, onToggleTheme }) {
  const vel = createVelocityTracker();
  const icons = new Map();
  const btns = new Map();

  railEl.innerHTML = `
    <div class="rail-brand" title="HAIZ · Experiment 003">
      <button class="rail-mark" data-home aria-label="返回一号教学楼">
        <span class="rail-mark-hz">HZ</span>
        <span class="rail-mark-badge">03</span>
      </button>
    </div>
    <nav class="rail-nav" data-rail-nav aria-label="同源研究导航">
      <div class="rail-halo" data-rail-halo aria-hidden="true"></div>
      <div class="rail-items" data-rail-items></div>
      <div class="rail-card" data-rail-card role="tooltip" aria-hidden="true">
        <div class="rail-card-title" data-rc-title></div>
        <div class="rail-card-sub" data-rc-sub></div>
      </div>
    </nav>
    <div class="rail-foot">
      <button class="rail-btn" data-search aria-label="全局检索 (⌘K)">
        <span class="rail-ic" data-search-ic></span>
      </button>
      <button class="rail-theme-dot" data-theme-toggle aria-label="切换宣纸亮色 / 墨砚暗色" title="切换亮暗主题">
        <span class="theme-orb"></span>
      </button>
    </div>
  `;

  const navEl = railEl.querySelector("[data-rail-nav]");
  const itemsEl = railEl.querySelector("[data-rail-items]");
  const haloEl = railEl.querySelector("[data-rail-halo]");
  const cardEl = railEl.querySelector("[data-rail-card]");
  const rcTitle = railEl.querySelector("[data-rc-title]");
  const rcSub = railEl.querySelector("[data-rc-sub]");

  const haloY = makeSpring(0, SPRING_PRESETS.halo);
  const cardY = makeSpring(0, SPRING_PRESETS.halo);
  let rafId = 0, lastT = 0;

  function stepNav(now) {
    rafId = 0;
    const dt = lastT ? Math.min(0.04, (now - lastT) / 1000) : 0.016;
    lastT = now;
    const m1 = stepSpring(haloY, dt);
    const m2 = stepSpring(cardY, dt);
    haloEl.style.transform = `translate3d(0, ${haloY.x.toFixed(1)}px, 0)`;
    cardEl.style.transform = `translate3d(0, ${cardY.x.toFixed(1)}px, 0)`;
    if (m1 || m2) rafId = requestAnimationFrame(stepNav);
  }
  function wakeNav() {
    if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(stepNav); }
  }

  function setNeighborSympathy(centerIdx, dir) {
    NAV_ITEMS.forEach((it, idx) => {
      const c = icons.get(it.id);
      if (!c) return;
      if (centerIdx < 0 || idx === centerIdx) c.setSympathy(0);
      else if (Math.abs(idx - centerIdx) === 1) c.setSympathy((idx - centerIdx) * 0.24 * (dir >= 0 ? 1 : -1));
      else c.setSympathy(0);
    });
  }

  function showHoverFor(btn, title, sub) {
    const nr = navEl.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const yHalo = br.top - nr.top + (br.height - 42) / 2;
    const yCard = br.top - nr.top + (br.height - 54) / 2;
    if (!haloEl.classList.contains("is-show")) {
      haloY.x = yHalo;
      cardY.x = yCard;
    }
    haloY.t = yHalo;
    cardY.t = yCard;
    rcTitle.textContent = title;
    rcSub.textContent = sub;
    haloEl.classList.add("is-show");
    cardEl.classList.add("is-show");
    wakeNav();
  }

  function hideHover() {
    haloEl.classList.remove("is-show");
    cardEl.classList.remove("is-show");
    setNeighborSympathy(-1, 1);
  }

  NAV_ITEMS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.className = "rail-btn";
    btn.dataset.id = item.id;
    btn.setAttribute("aria-label", `${item.label} · ${item.sub}`);
    btn.innerHTML = `<span class="rail-ic"></span>`;
    itemsEl.appendChild(btn);
    btns.set(item.id, btn);

    const ctrl = mountMuseV3Icon(btn.querySelector(".rail-ic"), item.id, { size: 24 });
    icons.set(item.id, ctrl);

    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      const v = vel.sample(e.clientX, e.clientY);
      const dir = Math.abs(v.vy) > 0.04 ? v.vy * 1.4 : 1;
      ctrl.setHover(true, dir);
      setNeighborSympathy(idx, dir);
      showHoverFor(btn, item.label, item.sub);
    });
    btn.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      ctrl.setHover(false, vel.vy);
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
    btn.addEventListener("click", () => onSelect(item.id));
  });

  navEl.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") vel.sample(e.clientX, e.clientY);
  });
  navEl.addEventListener("pointerleave", () => {
    vel.reset();
    hideHover();
  });

  // Search button with Muse 45° flip loupe
  const searchBtn = railEl.querySelector("[data-search]");
  const searchCtrl = mountMuseV3Icon(railEl.querySelector("[data-search-ic]"), "search", { size: 23 });
  icons.set("search", searchCtrl);
  searchBtn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    searchCtrl.setHover(true, 1.3);
  });
  searchBtn.addEventListener("pointerleave", () => { searchCtrl.setHover(false, 0); searchCtrl.setPress(false); });
  searchBtn.addEventListener("pointerdown", () => searchCtrl.setPress(true));
  searchBtn.addEventListener("pointerup", () => searchCtrl.setPress(false));
  searchBtn.addEventListener("click", () => onOpenSearch());

  railEl.querySelector("[data-home]").addEventListener("click", () => onSelect("architecture"));
  railEl.querySelector("[data-theme-toggle]").addEventListener("click", () => onToggleTheme());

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
