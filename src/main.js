/**
 * HAIZ · Experiment 003 — Application Orchestrator
 */

import { NAV_ITEMS } from "./data/homologous-studies.js";
import { mountMuseRail } from "./components/muse-rail.js";
import { mountMuseDock } from "./components/muse-dock.js";
import { mountCommandLens } from "./components/command-lens.js";
import { mountStudyArchitecture } from "./studies/study-architecture.js";
import { mountStudyTerminalia } from "./studies/study-terminalia.js";
import { mountStudyApparatus } from "./studies/study-apparatus.js";
import { mountStudyGallery } from "./studies/study-gallery.js";
import { mountStudyCompare } from "./studies/study-compare.js";

const state = {
  activeStudy: "architecture",
  theme: "light",
  reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false,
};

const workspaceEl = document.getElementById("workspace");
const railEl = document.getElementById("muse-rail");
const dockEl = document.getElementById("muse-dock");
const crumbNow = document.getElementById("crumb-now");
const crumbTag = document.getElementById("crumb-tag");
const statusText = document.getElementById("status-text");
const btnTheme = document.getElementById("btn-theme");
const btnMotion = document.getElementById("btn-motion");
const btnSearch = document.getElementById("btn-search");

let activeMount = null;

function setStatus(msg) {
  statusText.textContent = msg;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  btnTheme.textContent = theme === "dark" ? "墨砚暗色" : "宣纸亮色";
}

function applyMotion(reduced) {
  state.reducedMotion = Boolean(reduced);
  document.documentElement.dataset.reducedMotion = state.reducedMotion ? "true" : "false";
  btnMotion.textContent = state.reducedMotion ? "动态: 减弱" : "动态: 完整";
}

function openStudy(id, payload = {}) {
  const meta = NAV_ITEMS.find((x) => x.id === id) || NAV_ITEMS[0];
  state.activeStudy = meta.id;

  activeMount?.dispose?.();
  activeMount = null;
  workspaceEl.innerHTML = "";
  workspaceEl.scrollTop = 0;

  crumbNow.textContent = meta.label;
  crumbTag.textContent = meta.sub;
  rail.syncActive(meta.id);
  dock.syncActive(meta.id);

  if (meta.id === "architecture") {
    activeMount = mountStudyArchitecture({ container: workspaceEl, payload, onStatus: setStatus });
  } else if (meta.id === "terminalia") {
    activeMount = mountStudyTerminalia({ container: workspaceEl, payload, onStatus: setStatus });
  } else if (meta.id === "apparatus") {
    activeMount = mountStudyApparatus({ container: workspaceEl, payload, onStatus: setStatus });
  } else if (meta.id === "gallery") {
    activeMount = mountStudyGallery({
      container: workspaceEl,
      onOpenArchitecture: (p) => openStudy("architecture", p),
      onStatus: setStatus,
    });
  } else if (meta.id === "compare") {
    activeMount = mountStudyCompare({
      container: workspaceEl,
      onJumpTriptych: () => openStudy("architecture", { focus: "yihao", mode: "triptych" }),
      onStatus: setStatus,
    });
  }
}

const cmdLens = mountCommandLens({
  onNavigate: (studyId, payload) => openStudy(studyId, payload),
});

const rail = mountMuseRail({
  railEl,
  onSelect: (id) => openStudy(id),
  onOpenSearch: () => cmdLens.open(),
  onToggleTheme: () => applyTheme(state.theme === "dark" ? "light" : "dark"),
});

const dock = mountMuseDock({
  dockEl,
  onSelect: (id) => openStudy(id),
});

btnTheme.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
btnMotion.addEventListener("click", () => applyMotion(!state.reducedMotion));
btnSearch.addEventListener("click", () => cmdLens.open());

window.addEventListener("keydown", (e) => {
  if (cmdLens.isOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  const map = { "1": "architecture", "2": "terminalia", "3": "apparatus", "4": "gallery", "5": "compare" };
  if (map[e.key]) {
    e.preventDefault();
    openStudy(map[e.key]);
  }
});

// Expose verification & telemetry handle
window.__HAIZ_LAB3__ = {
  state,
  openStudy,
  getRail: () => rail,
  getDock: () => dock,
  getActiveMount: () => activeMount,
  setTheme: applyTheme,
  setReducedMotion: applyMotion,
};

applyTheme("light");
applyMotion(state.reducedMotion);
openStudy("architecture", { focus: "yihao", mode: "sweep" });
