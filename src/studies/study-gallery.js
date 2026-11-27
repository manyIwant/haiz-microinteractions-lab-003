/**
 * HAIZ Lab 003 · Study 04: Multi-Angle Monochrome Recognition Gallery
 * ("即使整个校园只剩下黑白线条，一个海中的学生也能认出那是自己的学校")
 *
 * Uses ONE live Homologous WebGL2 renderer to generate real, live-rendered plates directly
 * from `architecture.glb` (一号教学楼 / 府城北门 / 图书馆 / 凤栖堂 / 府城全园) across
 * Pure Monochrome Hairline Ink (0%), Architectural Clay Maquette (50%), and Real PBR (100%),
 * plus interactive multi-angle elevation inspection!
 */

import * as THREE from "../../vendor/three/three.module.min.js";
import { createHomologousStage } from "../engine/homologous-renderer.js";
import { loadArchitectureGLB } from "../engine/asset-cache.js";

const PLATES = [
  { id: "yihao-iso",   site: "SITE_yihao",            title: "一号教学楼 · 45° 等距线稿",    sub: "对称翼楼 · 1923 红瓦重檐门廊 · 五层水平外廊", az: 215, el: 27, ortho: true, spanK: 0.9 },
  { id: "yihao-front", site: "SITE_yihao",            title: "一号教学楼 · 正立面测绘",      sub: "纯正面建筑立面：窗格韵律与中轴挑檐清晰可辨", az: 180, el: 9,  ortho: true, spanK: 0.84 },
  { id: "beimen-iso",  site: "SITE_beimen",           title: "府城北门 · 绿釉飞檐等距",      sub: "400k 真实瓦片曲面轮廓与牌坊柱列",             az: 220, el: 22, ortho: true, spanK: 0.88 },
  { id: "library-iso", site: "SITE_library",          title: "图书馆 · 金属圆顶与弧窗",      sub: "顶部立缝穹顶与大挑檐水平遮阳外廊",             az: 225, el: 28, ortho: true, spanK: 0.92 },
  { id: "fengqi-iso",  site: "SITE_fengqitang_ting",  title: "凤栖堂 · 攒尖亭顶与红柱",      sub: "传统重檐攒尖屋面与开敞柱网骨架",               az: 45,  el: 26, ortho: true, spanK: 1.52 },
  { id: "campus-plan", site: null,                    title: "府城全园 · 26 栋实测轴测总图", sub: "北门至一二号楼与连廊共享真实空间坐标",         az: 220, el: 36, ortho: true, spanK: 0.96 },
];

export function mountStudyGallery({ container, onOpenArchitecture, onStatus }) {
  let stateVal = 0.0; // 0 = monochrome ink, 0.5 = clay maquette, 1 = real PBR, 'triptych' = 3-way strip
  let stateMode = "dial";

  container.innerHTML = `
    <div class="stack-layout">
      <section class="panel-card">
        <div class="vp-head">
          <div class="vp-head-left">
            <span class="eyebrow mono">STUDY 04 · MONOCHROME RECOGNITION PROOF · 多角度实源渲染检验</span>
            <h2 class="vp-title">「即使只剩下黑白线条，一个海中的学生也能认出自己的学校」</h2>
          </div>
          <div class="vp-mode-pills" data-gal-modes>
            <button class="pill is-on" data-gmode="ink">0% 纯黑白线稿</button>
            <button class="pill" data-gmode="clay">50% 纸雕白模</button>
            <button class="pill" data-gmode="real">100% 真实材质</button>
            <button class="pill" data-gmode="triptych">三态同源条带</button>
          </div>
        </div>
        <div class="panel-lead">
          下方 6 幅建筑测绘图版<strong>并非预先准备的静态图片</strong>，而是由单一真实 Blender 资产 <code>architecture.glb</code> 通过同源管线在你的浏览器内实时投影渲染。一键切换顶部表达状态，观察同一几何结构如何在纯线条、白模与真实材质间实现 <code>0.00 px</code> 锁定转换。
        </div>
      </section>

      <div class="gallery-grid" data-gallery-grid>
        ${PLATES.map((p) => `
          <article class="plate-shot-card" data-plate="${p.id}">
            <div class="plate-img-wrap">
              <img class="plate-img" data-img="${p.id}" alt="${p.title}" />
              <div class="plate-badge mono" data-badge="${p.id}">渲染中…</div>
            </div>
            <div class="plate-meta">
              <div>
                <h3 class="plate-name">${p.title}</h3>
                <p class="plate-sub">${p.sub}</p>
              </div>
              <button class="mini-btn" data-inspect="${p.site || "campus"}">实操精读 →</button>
            </div>
          </article>
        `).join("")}
      </div>

      <div class="offscreen-stage" data-offscreen aria-hidden="true"></div>
    </div>
  `;

  const offEl = container.querySelector("[data-offscreen]");
  const stage = createHomologousStage({
    host: offEl,
    initialReveal: 0.0,
    initialMode: "dial",
    ortho: true,
    creaseLo: 0.19,
    creaseHi: 0.44,
    depthScale: 0.92,
    realInk: 0.05,
    gridShow: true,
  });

  let archRoot = null;
  const siteNodes = new Map();
  let disposed = false;

  async function renderAllPlates() {
    if (!archRoot || disposed) return;
    stage.setMode(stateMode);
    if (stateMode === "dial") stage.setReveal(stateVal, true);

    const badgeText = stateMode === "triptych"
      ? "INK | CLAY | PBR"
      : stateVal < 0.25 ? "0% PURE INK" : stateVal < 0.75 ? "50% CLAY MAQUETTE" : "100% REAL PBR";

    for (const p of PLATES) {
      if (disposed) return;
      if (p.site) {
        for (const [k, node] of siteNodes.entries()) node.visible = k === p.site;
      } else {
        for (const node of siteNodes.values()) node.visible = true;
      }

      const target = p.site ? siteNodes.get(p.site) : archRoot;
      if (!target) continue;
      const box = new THREE.Box3().setFromObject(target);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y * 1.45, size.z);

      stage.setOrtho(p.ortho);
      stage.setView({
        az: p.az,
        el: p.el,
        dist: Math.max(24, maxDim * 2.4),
        span: maxDim * p.spanK,
        tx: center.x,
        ty: center.y,
        tz: center.z,
      }, true);

      // Wait one animation frame for demand-driven render pass to flush cleanly
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (disposed) return;

      const dataUrl = stage.canvas.toDataURL("image/png");
      const img = container.querySelector(`[data-img="${p.id}"]`);
      const badge = container.querySelector(`[data-badge="${p.id}"]`);
      if (img) img.src = dataUrl;
      if (badge) badge.textContent = badgeText;
    }

    onStatus?.(`多角度黑白线稿检验室 · 6 幅实源图版已实时生成 (${badgeText})`);
  }

  container.querySelectorAll("[data-gmode]").forEach((b) => {
    b.addEventListener("click", () => {
      container.querySelectorAll("[data-gmode]").forEach((x) => x.classList.toggle("is-on", x === b));
      const gm = b.dataset.gmode;
      if (gm === "triptych") { stateMode = "triptych"; }
      else {
        stateMode = "dial";
        stateVal = gm === "ink" ? 0.0 : gm === "clay" ? 0.5 : 1.0;
      }
      renderAllPlates();
    });
  });

  container.querySelectorAll("[data-inspect]").forEach((b) => {
    b.addEventListener("click", () => {
      const mapFocus = {
        SITE_yihao: "yihao",
        SITE_beimen: "beimen",
        SITE_library: "library",
        SITE_fengqitang_ting: "fengqi",
        campus: "campus",
      };
      onOpenArchitecture?.({
        focus: mapFocus[b.dataset.inspect] || "yihao",
        mode: stateMode === "triptych" ? "triptych" : "dial",
        reveal: stateVal,
      });
    });
  });

  loadArchitectureGLB().then((gltf) => {
    if (disposed) return;
    archRoot = gltf.scene.clone(true);
    archRoot.traverse((n) => {
      if (n.name && n.name.startsWith("SITE_")) siteNodes.set(n.name, n);
    });
    stage.scene.add(archRoot);
    stage.registerObject(archRoot);
    renderAllPlates();
  });

  return {
    dispose() {
      disposed = true;
      stage.dispose();
    },
  };
}
