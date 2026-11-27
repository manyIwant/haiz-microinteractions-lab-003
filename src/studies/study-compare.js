/**
 * HAIZ Lab 003 · Study 05: 001 ↔ 002 ↔ 003 Evolution & Kinetic Stress Lab
 *
 * Interactive 3-generation comparison:
 *   1. Side-by-side live kinetic docks: Lab 001 (static jump) vs Lab 002 (basic spring) vs Lab 003 (Muse × Hairline artworks)
 *   2. 60Hz Rapid Sweep & Mid-Flight Reversal Stress Test + Live 3-Channel Spring Oscilloscope
 *   3. Asset Homology Architecture Diff Table (Lab 002 Two-Layer Clip vs Lab 003 Single-Source Pixel-Locked Pipeline)
 */

import { mountMuseV3Icon, mountLab001Baseline, mountLab002Baseline } from "../engine/muse-icons-v3.js";
import { createVelocityTracker, makeSpring, stepSpring, SPRING_PRESETS } from "../engine/motion.js";

const CMP_ITEMS = [
  { id: "architecture", label: "一号楼" },
  { id: "terminalia",   label: "榄仁树" },
  { id: "apparatus",    label: "实验台" },
  { id: "gallery",      label: "检验室" },
  { id: "compare",      label: "显影尺" },
  { id: "search",       label: "检索" },
];

export function mountStudyCompare({ container, onJumpTriptych, onStatus }) {
  container.innerHTML = `
    <div class="stack-layout">
      <section class="panel-card">
        <div class="vp-head">
          <div class="vp-head-left">
            <span class="eyebrow mono">EVOLUTION DIFF · 001 ↔ 002 ↔ 003</span>
            <h2 class="vp-title">三代交互动效与资产融合演进对照台</h2>
          </div>
          <div class="sim-btn-row">
            <button class="btn-solid" data-stress-btn>60Hz 快速扫过与中途折返压测</button>
            <button class="btn-outline" data-chain-btn>演示「悬停 → 按压 → 激活」轨迹</button>
          </div>
        </div>
        <div class="panel-lead">
          请用鼠标依次快速滑过下方三组入口，直观对比图形雕塑感、内部几何演化、邻位耦合与高速折返动量：
        </div>
      </section>

      <div class="compare-3col">
        <section class="panel-card">
          <div class="vp-head">
            <div>
              <span class="eyebrow mono">LAB 001 · BASELINE</span>
              <h3 class="ins-h3">旧版 001：静态跳变</h3>
            </div>
            <span class="mono chip-tag" data-read-1>rest</span>
          </div>
          <div class="cmp-dock-box">
            <div class="cmp-strip" data-strip-1></div>
            <p class="cmp-caption">仅简单缩放/加粗；无悬停预演、无按压蓄力、无相邻耦合与方向冲量。</p>
          </div>
        </section>

        <section class="panel-card">
          <div class="vp-head">
            <div>
              <span class="eyebrow mono">LAB 002 · CONTINUOUS</span>
              <h3 class="ins-h3">旧版 002：基础连续弹簧</h3>
            </div>
            <span class="mono chip-tag" data-read-2>rest</span>
          </div>
          <div class="cmp-dock-box">
            <div class="cmp-strip" data-strip-2></div>
            <p class="cmp-caption">实现了悬停连续数值，但图标仍为 21px 功能简图，缺乏独立雕塑造型与结构运动。</p>
          </div>
        </section>

        <section class="panel-card is-hero-card">
          <div class="vp-head">
            <div>
              <span class="eyebrow mono">LAB 003 · MUSE × HAIRLINE ARTWORKS</span>
              <h3 class="ins-h3">新版 003：独立微动效艺术作品</h3>
            </div>
            <span class="mono chip-tag is-accent" data-read-3>rest</span>
          </div>
          <div class="cmp-dock-box">
            <div class="cmp-strip is-v3" data-strip-3>
              <div class="cmp-halo" data-halo-3></div>
            </div>
            <p class="cmp-caption">一号楼重檐抬升绘窗、榄仁三层叶冠逐级拂风、小车轮轴联动打点、45° 镜片轴翻转 + 邻位微倾 + 零跳跃打断。</p>
          </div>
        </section>
      </div>

      <section class="panel-card">
        <div class="vp-head">
          <div>
            <span class="eyebrow mono">LIVE 3-CHANNEL SPRING OSCILLOSCOPE · 实时连续物理轨迹</span>
            <h3 class="ins-h3">悬停 (0.62) → 按压 (0.44) → 激活 (1.00) 同一条物理曲线（虚线=001，灰=002，实墨=003，绿=003 方向动量）</h3>
          </div>
          <span class="mono chip-tag" data-scope-read>ready</span>
        </div>
        <div class="scope-wrap">
          <canvas class="scope-canvas" data-scope width="1080" height="156"></canvas>
        </div>
      </section>

      <section class="panel-card">
        <div class="vp-head">
          <div>
            <span class="eyebrow mono">HOMOLOGY ARCHITECTURE · 真实资产融合范式升级</span>
            <h3 class="ins-h3">为什么 003 彻底告别了 002 的「异源画面裁切」</h3>
          </div>
          <button class="btn-outline" data-jump-triptych>前往一号楼「三态并置」现场验证 →</button>
        </div>
        <div class="table-wrap">
          <table class="diff-table">
            <thead>
              <tr>
                <th>比较维度</th>
                <th>Lab 001（纯抽象实验）</th>
                <th>Lab 002（双层拼接裁切）</th>
                <th>Lab 003（单源同源视觉语言）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>资产构建逻辑</strong></td>
                <td>手工代码编写抽象方盒白模</td>
                <td>左侧保留抽象方盒，右侧放入真实模型/照片拉幕</td>
                <td><strong>直接以 HAIZ 真实 GLB/数据为唯一母本</strong>提取线条与白模</td>
              </tr>
              <tr>
                <td><strong>空间对齐精度</strong></td>
                <td>无真实资产对应</td>
                <td>建筑轮廓、门廊、窗格与坐标无法对齐</td>
                <td><strong>0.00 px 像素级锁定</strong>（同一 3D 网格、同一相机矩阵、三通道实时着色）</td>
              </tr>
              <tr>
                <td><strong>纯黑白线稿辨识度</strong></td>
                <td>通用几何体，难以直接认出海中</td>
                <td>仍为通用几何体</td>
                <td><strong>一号楼重檐门廊、北门绿釉飞檐、图书馆圆顶、榄仁层塔树冠</strong>仅凭线条即可辨认</td>
              </tr>
              <tr>
                <td><strong>仪器运动一致性</strong></td>
                <td>独立抽象滑块示意</td>
                <td>独立嵌入外框页面</td>
                <td>50 Hz 打点计时器<strong>小车轮轴、振针、滑轮与实时打点纸带</strong>在三态中同频运动</td>
              </tr>
              <tr>
                <td><strong>图标视觉与动效</strong></td>
                <td>静态跳变，无悬停预演</td>
                <td>连续弹簧，基础 21px 功能简图</td>
                <td><strong>28×28 Muse × Hairline 独立微动效作品</strong>，兼具造型美感、速度冲量与邻位耦合</td>
              </tr>
              <tr>
                <td><strong>移动端无 Hover 体验</strong></td>
                <td>点击切换</td>
                <td>单击直达 + 单手横向滑选</td>
                <td>完整继承<strong>零二次点击</strong> + 单手磁吸滑选与精修视觉浮层</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const s1El = container.querySelector("[data-strip-1]");
  const s2El = container.querySelector("[data-strip-2]");
  const s3El = container.querySelector("[data-strip-3]");
  const halo3 = container.querySelector("[data-halo-3]");
  const read1 = container.querySelector("[data-read-1]");
  const read2 = container.querySelector("[data-read-2]");
  const read3 = container.querySelector("[data-read-3]");
  const scopeRead = container.querySelector("[data-scope-read]");

  const c1Map = new Map();
  const c2Map = new Map();
  const c3Map = new Map();
  const b3Map = new Map();
  const vel3 = createVelocityTracker();

  const haloX = makeSpring(0, SPRING_PRESETS.halo);
  let activeId = "architecture";
  let probeId = "architecture";

  function buildStrip(host, factory, map, labelEl, isV3 = false) {
    CMP_ITEMS.forEach((it, idx) => {
      const btn = document.createElement("button");
      btn.className = `cmp-btn ${it.id === activeId ? "is-on" : ""}`;
      btn.dataset.cid = it.id;
      btn.innerHTML = `<span class="cmp-ic"></span><span class="cmp-lbl">${it.label}</span>`;
      host.appendChild(btn);
      if (isV3) b3Map.set(it.id, btn);

      const ctrl = factory(btn.querySelector(".cmp-ic"), it.id, { size: 24 });
      ctrl.setActive(it.id === activeId);
      map.set(it.id, ctrl);

      btn.addEventListener("pointerenter", (e) => {
        probeId = it.id;
        if (isV3) {
          const v = vel3.sample(e.clientX, e.clientY);
          const dv = Math.abs(v.vx) > 0.04 ? v.vx * 1.6 : 1.0;
          ctrl.setHover(true, dv);
          CMP_ITEMS.forEach((other, j) => {
            const oc = c3Map.get(other.id);
            if (j === idx) oc.setSympathy(0);
            else if (Math.abs(j - idx) === 1) oc.setSympathy((j - idx) * 0.28 * (dv >= 0 ? 1 : -1));
            else oc.setSympathy(0);
          });
          const sr = s3El.getBoundingClientRect();
          const br = btn.getBoundingClientRect();
          const x = br.left - sr.left;
          if (!halo3.classList.contains("is-show")) haloX.x = x;
          haloX.t = x;
          halo3.style.width = `${br.width}px`;
          halo3.classList.add("is-show");
          labelEl.textContent = `${dv >= 0 ? "→" : "←"} ${it.label}`;
        } else {
          ctrl.setHover(true, 1);
          labelEl.textContent = `hover · ${it.label}`;
        }
      });

      btn.addEventListener("pointerleave", () => {
        ctrl.setHover(false, isV3 ? vel3.vx : 0);
        ctrl.setPress(false);
      });
      btn.addEventListener("pointerdown", () => ctrl.setPress(true));
      btn.addEventListener("pointerup", () => ctrl.setPress(false));
      btn.addEventListener("click", () => {
        activeId = it.id;
        for (const m of [c1Map, c2Map, c3Map]) {
          for (const [k, c] of m.entries()) c.setActive(k === activeId);
        }
        container.querySelectorAll("[data-cid]").forEach((b) => b.classList.toggle("is-on", b.dataset.cid === activeId));
      });
    });

    if (isV3) {
      host.addEventListener("pointermove", (e) => vel3.sample(e.clientX, e.clientY));
      host.addEventListener("pointerleave", () => {
        halo3.classList.remove("is-show");
        vel3.reset();
        CMP_ITEMS.forEach((it) => c3Map.get(it.id)?.setSympathy(0));
        labelEl.textContent = "rest";
      });
    } else {
      host.addEventListener("pointerleave", () => { labelEl.textContent = "rest"; });
    }
  }

  buildStrip(s1El, mountLab001Baseline, c1Map, read1, false);
  buildStrip(s2El, mountLab002Baseline, c2Map, read2, false);
  buildStrip(s3El, mountMuseV3Icon, c3Map, read3, true);

  // ==================== LIVE 3-CHANNEL SPRING OSCILLOSCOPE ====================
  const canvas = container.querySelector("[data-scope]");
  const ctx = canvas.getContext("2d");
  const N = 210;
  const h1 = new Array(N).fill(0);
  const h2 = new Array(N).fill(0);
  const h3 = new Array(N).fill(0);
  const hk = new Array(N).fill(0);
  let raf = 0;
  let lastT = 0;
  let timers = [];

  function drawScope(now) {
    raf = requestAnimationFrame(drawScope);
    const dt = lastT ? Math.min(0.04, (now - lastT) / 1000) : 0.016;
    lastT = now;

    if (stepSpring(haloX, dt)) {
      halo3.style.transform = `translate3d(${haloX.x.toFixed(1)}px, 0, 0)`;
    }

    const m1 = c1Map.get(probeId)?.getMetrics() || { morph: 0 };
    const m2 = c2Map.get(probeId)?.getMetrics() || { morph: 0 };
    const m3 = c3Map.get(probeId)?.getMetrics() || { morph: 0, kinetic: 0 };

    h1.push(m1.morph); h1.shift();
    h2.push(m2.morph); h2.shift();
    h3.push(m3.morph); h3.shift();
    hk.push(m3.kinetic); hk.shift();

    const dark = document.documentElement.dataset.theme === "dark";
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle drafting horizontal guide lines
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.07)" : "rgba(20,23,28,0.07)";
    ctx.lineWidth = 1;
    for (const frac of [0.2, 0.5, 0.8]) {
      ctx.beginPath(); ctx.moveTo(0, H * frac); ctx.lineTo(W, H * frac); ctx.stroke();
    }

    const plot = (arr, color, width, dash = [], scaleY = 0.62, baseY = 0.84) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * W;
        const y = H * baseY - arr[i] * H * scaleY;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    plot(h1, dark ? "rgba(255,255,255,0.28)" : "rgba(20,23,28,0.26)", 1.4, [5, 5]);
    plot(h2, dark ? "rgba(180,190,205,0.45)" : "rgba(105,113,126,0.5)", 1.6);
    plot(hk, dark ? "#45c496" : "#16684c", 1.8, [], 0.24, 0.5);
    plot(h3, dark ? "#f1f4f9" : "#14171c", 2.3);
  }
  raf = requestAnimationFrame(drawScope);

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // 60Hz Rapid Sweep & Mid-Flight Reversal Stress Test
  container.querySelector("[data-stress-btn]").addEventListener("click", () => {
    clearTimers();
    const seq = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 2];
    scopeRead.textContent = "60Hz 往返压测中…";
    seq.forEach((idx, step) => {
      timers.push(setTimeout(() => {
        const it = CMP_ITEMS[idx];
        const prev = step > 0 ? seq[step - 1] : -1;
        const dir = idx >= prev ? 1.8 : -1.8;
        probeId = it.id;
        CMP_ITEMS.forEach((o, j) => {
          const on = j === idx;
          c1Map.get(o.id)?.setHover(on, 0);
          c2Map.get(o.id)?.setHover(on, 0);
          c3Map.get(o.id)?.setHover(on, on ? dir : 0);
          if (!on) c3Map.get(o.id)?.setSympathy(Math.abs(j - idx) === 1 ? (j - idx) * 0.28 * Math.sign(dir) : 0);
          else c3Map.get(o.id)?.setSympathy(0);
        });
        const btn = b3Map.get(it.id);
        if (btn) {
          const sr = s3El.getBoundingClientRect();
          const br = btn.getBoundingClientRect();
          haloX.t = br.left - sr.left;
          halo3.style.width = `${br.width}px`;
          halo3.classList.add("is-show");
        }
        read3.textContent = `${dir > 0 ? "快速正向 →" : "中途反转 ←"} ${it.label}`;
      }, step * 105));
    });
    timers.push(setTimeout(() => {
      CMP_ITEMS.forEach((o) => {
        c1Map.get(o.id)?.setHover(false, 0);
        c2Map.get(o.id)?.setHover(false, 0);
        c3Map.get(o.id)?.setHover(false, 0);
        c3Map.get(o.id)?.setSympathy(0);
      });
      halo3.classList.remove("is-show");
      read3.textContent = "平滑归位";
      scopeRead.textContent = "零跳跃折返通过";
    }, seq.length * 105 + 260));
  });

  // Hover -> Press -> Active single trajectory demo
  container.querySelector("[data-chain-btn]").addEventListener("click", () => {
    clearTimers();
    const target = "terminalia";
    probeId = target;
    scopeRead.textContent = "悬停 (0.62)…";
    [c1Map, c2Map, c3Map].forEach((m) => { m.get(target)?.setActive(false); m.get(target)?.setHover(true, 1.5); });
    timers.push(setTimeout(() => {
      scopeRead.textContent = "按压蓄力 (0.44)…";
      [c1Map, c2Map, c3Map].forEach((m) => m.get(target)?.setPress(true));
    }, 440));
    timers.push(setTimeout(() => {
      scopeRead.textContent = "释放激活 (1.00) ✓";
      activeId = target;
      [c1Map, c2Map, c3Map].forEach((m) => {
        m.get(target)?.setPress(false);
        for (const [k, c] of m.entries()) c.setActive(k === target);
      });
      container.querySelectorAll("[data-cid]").forEach((b) => b.classList.toggle("is-on", b.dataset.cid === target));
    }, 760));
    timers.push(setTimeout(() => {
      [c1Map, c2Map, c3Map].forEach((m) => m.get(target)?.setHover(false, 0));
    }, 1220));
  });

  container.querySelector("[data-jump-triptych]").addEventListener("click", () => onJumpTriptych?.());
  onStatus?.("001 ↔ 002 ↔ 003 演进对照 · 对比三代图标雕塑感、60Hz 折返动量与单源同源架构");

  return {
    dispose() {
      cancelAnimationFrame(raf);
      clearTimers();
      for (const c of c2Map.values()) c.destroy?.();
      for (const c of c3Map.values()) c.destroy?.();
    },
  };
}
