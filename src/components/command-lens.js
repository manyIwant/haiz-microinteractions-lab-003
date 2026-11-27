/**
 * HAIZ Lab 003 · Quick Command Lens (⌘K)
 */

import { SEARCH_COMMANDS } from "../data/homologous-studies.js";

export function mountCommandLens({ onNavigate }) {
  const backdrop = document.createElement("div");
  backdrop.className = "cmd-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.innerHTML = `
    <div class="cmd-dialog" role="dialog" aria-label="同源资产检索">
      <div class="cmd-head">
        <span class="cmd-ico mono">⌘K</span>
        <input type="text" class="cmd-input" data-cmd-input placeholder="检索同源研究：一号教学楼、北门、图书馆、榄仁冬枝、50Hz 打点计时器…" />
        <button class="btn-ghost mono" data-cmd-close>ESC</button>
      </div>
      <div class="cmd-list" data-cmd-list></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const input = backdrop.querySelector("[data-cmd-input]");
  const listEl = backdrop.querySelector("[data-cmd-list]");
  let isOpen = false;
  let filtered = SEARCH_COMMANDS.slice();
  let sel = 0;

  function render() {
    listEl.innerHTML = filtered.length
      ? filtered.map((c, idx) => `
          <button class="cmd-row ${idx === sel ? "is-sel" : ""}" data-idx="${idx}">
            <span class="cmd-row-title">${c.title}</span>
            <span class="cmd-row-meta mono">${c.meta}</span>
          </button>
        `).join("")
      : `<div class="cmd-empty">未匹配到同源研究对象</div>`;
    listEl.querySelectorAll("[data-idx]").forEach((btn) => {
      btn.addEventListener("mouseenter", () => { sel = Number(btn.dataset.idx); syncSel(); });
      btn.addEventListener("click", () => commit(Number(btn.dataset.idx)));
    });
  }

  function syncSel() {
    listEl.querySelectorAll("[data-idx]").forEach((b, i) => b.classList.toggle("is-sel", i === sel));
  }

  function commit(idx) {
    const item = filtered[idx];
    if (!item) return;
    close();
    onNavigate(item.study, item.payload);
  }

  function open() {
    isOpen = true;
    input.value = "";
    filtered = SEARCH_COMMANDS.slice();
    sel = 0;
    render();
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => input.focus(), 30);
  }

  function close() {
    isOpen = false;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = q
      ? SEARCH_COMMANDS.filter((c) => `${c.title} ${c.meta}`.toLowerCase().includes(q))
      : SEARCH_COMMANDS.slice();
    sel = 0;
    render();
  });

  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
  backdrop.querySelector("[data-cmd-close]").addEventListener("click", close);

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      isOpen ? close() : open();
      return;
    }
    if (!isOpen) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); syncSel(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); syncSel(); }
    else if (e.key === "Enter") { e.preventDefault(); commit(sel); }
  });

  return { open, close, isOpen: () => isOpen };
}
