/**
 * HAIZ Lab 003 · Homologous Study 03: 50 Hz Ticker-Timer Physics Apparatus
 *
 * Homologous 3D mechanical assembly derived directly from HAIZ Experimentarium
 * (`phy-ticker-velocity` in `experimentarium/js/domains/phy-mechanics.js`, T = 0.02 s,
 * T_count = 0.10 s, v_n = (x_{n+1} - x_{n-1}) / (2 T_count)).
 *
 * Proves FUNCTIONAL + KINEMATIC HOMOLOGY:
 *   The exact same beechwood track, aluminum scale, 50Hz brass electromagnetic coils, vibrating
 *   copper striker, unspooling paper tape, stamped 0.02s carbon dots, spoked cart wheels, end pulley,
 *   tow-cord, and hanging brass weight operate live in real time across Pure Hairline Engineering Ink,
 *   Sculptural Paper Maquette, and Realistic Brushed-Metal/Wood PBR with 0.00px offset!
 */

import * as THREE from "../../vendor/three/three.module.min.js";
import { createHomologousStage } from "../engine/homologous-renderer.js";
import { APPARATUS_MODES, APPARATUS_ANGLES } from "../data/homologous-studies.js";
import { clamp } from "../engine/motion.js";

export function mountStudyApparatus({ container, payload = {}, onStatus }) {
  let modeIdx = 0;
  let currentReveal = payload.reveal !== undefined ? payload.reveal : 0.0;
  let viewMode = payload.mode || "sweep";
  let activeAngleId = "iso";

  container.innerHTML = `
    <div class="study-layout">
      <section class="viewport-card">
        <div class="vp-head">
          <div class="vp-head-left">
            <span class="eyebrow mono">STUDY 03 · EXPERIMENTARIUM PHY-01 HOMOLOGY</span>
            <h2 class="vp-title">50 Hz 打点计时器小车实验台 · 运动与材质同源</h2>
          </div>
          <div class="vp-mode-pills">
            <button class="pill ${viewMode === "dial" ? "is-on" : ""}" data-mode="dial">连续显影</button>
            <button class="pill ${viewMode === "sweep" ? "is-on" : ""}" data-mode="sweep">同源波前</button>
            <button class="pill ${viewMode === "loupe" ? "is-on" : ""}" data-mode="loupe">透视镜</button>
            <button class="pill ${viewMode === "triptych" ? "is-on" : ""}" data-mode="triptych">三态并置</button>
          </div>
        </div>

        <div class="vp-stage" data-stage-host></div>

        <div class="vp-hud-bar">
          <div class="vp-hud-group" data-dial-wrap>
            <span class="mono hud-lbl">同源显影轴</span>
            <input type="range" class="hl-slider" data-rev-slider min="0" max="1" step="0.01" value="${currentReveal}" />
            <div class="seg-mini">
              <button class="mini-btn" data-rev-preset="0">工程线稿</button>
              <button class="mini-btn" data-rev-preset="0.5">纸白模</button>
              <button class="mini-btn" data-rev-preset="1">真实仪器</button>
            </div>
          </div>
          <div class="vp-hud-group" data-angle-pills>
            ${APPARATUS_ANGLES.map((a) => `<button class="mini-btn ${a.id === activeAngleId ? "is-on" : ""}" data-ang="${a.id}">${a.label}</button>`).join("")}
          </div>
        </div>
      </section>

      <aside class="inspector-card">
        <div class="ins-section">
          <div class="ins-kicker mono">REAL KINEMATICS · 在任意显影状态下运行真实物理</div>
          <div class="sim-btn-row">
            <button class="btn-solid" data-run-sim>▶ 释放小车打点</button>
            <button class="btn-outline" data-reset-sim>复位纸带</button>
          </div>
          <div class="seg-row" data-kin-modes style="margin-top:8px">
            ${APPARATUS_MODES.map((m, i) => `<button class="mini-btn ${i === modeIdx ? "is-on" : ""}" data-km="${i}">${m.label}</button>`).join("")}
          </div>
          <p class="ins-p" data-km-desc style="margin-top:8px"></p>
        </div>

        <div class="ins-section">
          <div class="ins-kicker mono">LIVE TAPE TELEMETRY · 纸带实时采样 (T = 0.02 s)</div>
          <div class="stat-grid">
            <div class="stat-box"><span class="mono">小车位移 x</span><strong class="mono" data-sim-x>0.00 m</strong></div>
            <div class="stat-box"><span class="mono">瞬时速度 v</span><strong class="mono" data-sim-v>0.00 m/s</strong></div>
            <div class="stat-box"><span class="mono">已打墨点数</span><strong class="mono" data-sim-dots>0 点</strong></div>
            <div class="stat-box"><span class="mono">中心差分 vₙ</span><strong class="mono" data-sim-vn>--</strong></div>
          </div>
        </div>

        <div class="ins-section">
          <div class="ins-kicker mono">MECHANICAL ANATOMY · 部件关系一致</div>
          <div class="mat-pill-row" data-part-pills>
            <button class="mat-tag is-on" data-mkey="">全部机构</button>
            <button class="mat-tag" data-mkey="BrassCoil">50Hz 黄铜线圈</button>
            <button class="mat-tag" data-mkey="CartChassis">牵引小车与轮轴</button>
            <button class="mat-tag" data-mkey="AluminumScale">毫米刻度尺</button>
            <button class="mat-tag" data-mkey="BeechTrack">榉木导轨底座</button>
          </div>
          <div class="proof-callout" style="margin-top:8px">
            <span class="proof-dot"></span>
            <span>轮轴转角 <code>θ = Δx / r</code>、振针 50 Hz 振幅、滑轮旋转、拉绳张力与纸带墨点在<strong>工程线稿、纸雕白模与实体黄铜木座</strong>下完全一致。</span>
          </div>
        </div>
      </aside>
    </div>
  `;

  const hostEl = container.querySelector("[data-stage-host]");
  const revSlider = container.querySelector("[data-rev-slider]");
  const runBtn = container.querySelector("[data-run-sim]");
  const kmDesc = container.querySelector("[data-km-desc]");
  const xEl = container.querySelector("[data-sim-x]");
  const vEl = container.querySelector("[data-sim-v]");
  const dotsEl = container.querySelector("[data-sim-dots]");
  const vnEl = container.querySelector("[data-sim-vn]");

  // ==================== BUILD REAL HOMOLOGOUS 3D LAB BENCH ====================
  const mats = {
    wood: new THREE.MeshStandardMaterial({ name: "BeechTrack", color: 0xc9a87c, roughness: 0.72, metalness: 0.0 }),
    trackTop: new THREE.MeshStandardMaterial({ name: "TrackSurface", color: 0xdfd4be, roughness: 0.84, metalness: 0.0 }),
    scale: new THREE.MeshStandardMaterial({ name: "AluminumScale", color: 0xd5dce2, roughness: 0.34, metalness: 0.58 }),
    iron: new THREE.MeshStandardMaterial({ name: "CastIronTimer", color: 0x38434e, roughness: 0.52, metalness: 0.45 }),
    brass: new THREE.MeshStandardMaterial({ name: "BrassCoil", color: 0xd4a44c, roughness: 0.28, metalness: 0.78 }),
    copper: new THREE.MeshStandardMaterial({ name: "CopperStriker", color: 0xb85e36, roughness: 0.32, metalness: 0.68 }),
    cart: new THREE.MeshStandardMaterial({ name: "CartChassis", color: 0xeaf0f5, roughness: 0.36, metalness: 0.25 }),
    wheel: new THREE.MeshStandardMaterial({ name: "CartChassis", color: 0x252c35, roughness: 0.55, metalness: 0.35 }),
    tape: new THREE.MeshStandardMaterial({ name: "PaperTape", color: 0xfbf7ee, roughness: 0.92, metalness: 0.0 }),
    dotInk: new THREE.MeshStandardMaterial({ name: "InkDot", color: 0x161c24, roughness: 0.85, metalness: 0.0 }),
    dotCount: new THREE.MeshStandardMaterial({ name: "CopperStriker", color: 0xc0522b, roughness: 0.45, metalness: 0.3 }),
    cord: new THREE.MeshStandardMaterial({ name: "TowCord", color: 0x4b5563, roughness: 0.8, metalness: 0.0 }),
  };

  const bench = new THREE.Group();
  const TRACK_Y = 0.28;
  const CART_X0 = -1.95; // start x in world units (1m = 3.2 world units)
  const SCALE_M = 3.1;
  const MAX_X_M = 1.42;

  // 1. Beechwood bench + chamfered track deck + legs
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 1.85), mats.wood);
  baseSlab.position.set(0, 0.13, 0);
  baseSlab.receiveShadow = true;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 1.02), mats.trackTop);
  deck.position.set(0, 0.275, -0.08);
  deck.receiveShadow = true;
  bench.add(baseSlab, deck);

  for (const lx of [-3.1, 3.1]) {
    for (const lz of [-0.68, 0.68]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.36, 16), mats.iron);
      foot.position.set(lx, -0.18, lz);
      bench.add(foot);
    }
  }

  // 2. Anodized aluminum metric ruler + real 10cm graduation ridges
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 0.32), mats.scale);
  ruler.position.set(0.18, TRACK_Y + 0.025, 0.52);
  bench.add(ruler);
  for (let i = 0; i <= 15; i++) {
    const tx = CART_X0 - 0.55 + i * 0.1 * SCALE_M;
    if (tx > 2.95) continue;
    const major = i % 5 === 0;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, major ? 0.22 : 0.13), mats.iron);
    tick.position.set(tx, TRACK_Y + 0.05, 0.48 + (major ? 0 : -0.04));
    bench.add(tick);
  }

  // 3. 50 Hz Electromagnetic Ticker-Timer (cast iron base + twin brass coils + guide yoke + copper striker)
  const timerGrp = new THREE.Group();
  timerGrp.position.set(-2.95, TRACK_Y + 0.02, -0.08);
  const timerBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.86), mats.iron);
  timerBase.position.y = 0.08;
  const timerCore = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.68), mats.iron);
  timerCore.position.set(-0.14, 0.32, 0);
  const coilL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 24), mats.brass);
  coilL.position.set(0.24, 0.32, -0.2);
  const coilR = coilL.clone();
  coilR.position.z = 0.2;
  const binding1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), mats.brass);
  binding1.position.set(-0.34, 0.58, -0.18);
  const binding2 = binding1.clone();
  binding2.position.z = 0.18;
  const guideBridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.46), mats.scale);
  guideBridge.position.set(0.45, 0.16, 0);
  const strikerArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.07), mats.copper);
  strikerArm.position.set(0.26, 0.42, 0);
  const strikerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.26, 12), mats.copper);
  strikerPin.position.set(0.42, 0.28, 0);
  timerGrp.add(timerBase, timerCore, coilL, coilR, binding1, binding2, guideBridge, strikerArm, strikerPin);
  bench.add(timerGrp);

  // 4. Unspooling paper tape + 50Hz dot instanced pools
  const tapeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.012, 0.22), mats.tape);
  tapeMesh.position.set(-2.45, TRACK_Y + 0.032, -0.08);
  bench.add(tapeMesh);

  const MAX_DOTS = 140;
  const dotGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.014, 10);
  const rawDotInst = new THREE.InstancedMesh(dotGeo, mats.dotInk, MAX_DOTS);
  const countDotGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.018, 12);
  const countDotInst = new THREE.InstancedMesh(countDotGeo, mats.dotCount, 28);
  rawDotInst.frustumCulled = false;
  countDotInst.frustumCulled = false;
  bench.add(rawDotInst, countDotInst);

  // 5. Precision Physics Cart (chassis + brass calibration block + 4 spoked wheels!)
  const cartGrp = new THREE.Group();
  cartGrp.position.set(CART_X0, TRACK_Y + 0.02, -0.08);
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.26, 0.62), mats.cart);
  cartBody.position.y = 0.27;
  const cartDeck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.5), mats.scale);
  cartDeck.position.y = 0.42;
  const cartMass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.24, 24), mats.brass);
  cartMass.position.set(-0.08, 0.57, 0);
  const tapeClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.26), mats.copper);
  tapeClamp.position.set(-0.44, 0.42, 0);
  const towHook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 10, 18), mats.brass);
  towHook.position.set(0.5, 0.28, 0);
  cartGrp.add(cartBody, cartDeck, cartMass, tapeClamp, towHook);

  const WHEEL_R = 0.125;
  const wheels = [];
  for (const wx of [-0.3, 0.3]) {
    for (const wz of [-0.34, 0.34]) {
      const wGrp = new THREE.Group();
      wGrp.position.set(wx, WHEEL_R, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.07, 22), mats.wheel);
      rim.rotation.x = Math.PI / 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(WHEEL_R * 1.75, 0.026, 0.082), mats.scale);
      wGrp.add(rim, spoke);
      cartGrp.add(wGrp);
      wheels.push(wGrp);
    }
  }
  bench.add(cartGrp);

  // 6. End Clamp + Spoked Brass Pulley + Tow Cord + Hanging Slotted Brass Mass
  const PULLEY_X = 3.68, PULLEY_Y = TRACK_Y + 0.28, PULLEY_R = 0.18;
  const clampBracket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.34), mats.iron);
  clampBracket.position.set(3.48, TRACK_Y + 0.04, -0.08);
  const pulleyGrp = new THREE.Group();
  pulleyGrp.position.set(PULLEY_X, PULLEY_Y, -0.08);
  const pRim = new THREE.Mesh(new THREE.TorusGeometry(PULLEY_R, 0.036, 12, 28), mats.brass);
  const pSpoke1 = new THREE.Mesh(new THREE.BoxGeometry(PULLEY_R * 1.9, 0.03, 0.03), mats.brass);
  const pSpoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, PULLEY_R * 1.9, 0.03), mats.brass);
  pulleyGrp.add(pRim, pSpoke1, pSpoke2);
  bench.add(clampBracket, pulleyGrp);

  const horizCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), mats.cord);
  horizCord.rotation.z = Math.PI / 2;
  const vertCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), mats.cord);
  const hangerGrp = new THREE.Group();
  const hDisk1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 24), mats.brass);
  const hDisk2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 24), mats.brass);
  hDisk2.position.y = -0.11;
  const hStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.26, 12), mats.scale);
  hStem.position.y = 0.06;
  hangerGrp.add(hDisk1, hDisk2, hStem);
  bench.add(horizCord, vertCord, hangerGrp);

  // ==================== REAL 50 Hz PHYSICS STATE ====================
  let simRunning = false;
  let simT = 0;
  let simX = 0;
  let simV = 0;
  let nextDotT = 0;
  const rawDots = [];
  const countPts = [];
  const dummyM = new THREE.Matrix4();

  function hideAllDots() {
    dummyM.makeTranslation(0, -80, 0);
    for (let i = 0; i < MAX_DOTS; i++) rawDotInst.setMatrixAt(i, dummyM);
    for (let i = 0; i < 28; i++) countDotInst.setMatrixAt(i, dummyM);
    rawDotInst.instanceMatrix.needsUpdate = true;
    countDotInst.instanceMatrix.needsUpdate = true;
  }

  function accelAt(t) {
    const m = APPARATUS_MODES[modeIdx];
    if (m.id === "pulse") return m.a0 * (0.65 + 0.55 * Math.sin(2.5 * t));
    return m.a0;
  }

  function syncAssembly() {
    const worldDx = simX * SCALE_M;
    const cartX = CART_X0 + worldDx;
    cartGrp.position.x = cartX;

    // True kinematic wheel & pulley rotation!
    const wheelRot = -worldDx / WHEEL_R;
    for (const w of wheels) w.rotation.z = wheelRot;
    pulleyGrp.rotation.z = -worldDx / PULLEY_R;

    // Unspooling paper tape from timer guide (-2.50) to cart rear clamp (cartX - 0.44)
    const tapeStart = -2.5;
    const tapeEnd = cartX - 0.44;
    const tapeLen = Math.max(0.12, tapeEnd - tapeStart);
    tapeMesh.scale.x = tapeLen;
    tapeMesh.position.x = (tapeStart + tapeEnd) * 0.5;

    // 50 Hz striker needle vibration
    strikerPin.position.y = 0.28 - (simRunning ? Math.abs(Math.sin(simT * Math.PI * 50)) * 0.075 : 0);

    // Tow cord spanning horizontally & hanging down
    const hookX = cartX + 0.52;
    const hLen = Math.max(0.05, PULLEY_X - hookX);
    horizCord.scale.y = hLen;
    horizCord.position.set((hookX + PULLEY_X) * 0.5, PULLEY_Y + PULLEY_R * 0.85, -0.08);

    const dropLen = 0.48 + worldDx * 0.36;
    vertCord.scale.y = dropLen;
    vertCord.position.set(PULLEY_X + PULLEY_R * 0.92, PULLEY_Y - dropLen * 0.5, -0.08);
    hangerGrp.position.set(PULLEY_X + PULLEY_R * 0.92, PULLEY_Y - dropLen - 0.08, -0.08);

    // Update live stamped ink dots traveling WITH the tape!
    const dCount = Math.min(MAX_DOTS, rawDots.length);
    for (let i = 0; i < dCount; i++) {
      // Dot stamped when cart was at d.x sits at distance (simX - d.x) ahead of the striker
      const dotWorldX = tapeStart + (simX - rawDots[i].x) * SCALE_M;
      dummyM.makeTranslation(dotWorldX, TRACK_Y + 0.044, -0.08);
      rawDotInst.setMatrixAt(i, dummyM);
    }
    rawDotInst.instanceMatrix.needsUpdate = true;

    const cCount = Math.min(28, countPts.length);
    for (let i = 0; i < cCount; i++) {
      const cWorldX = tapeStart + (simX - countPts[i].x) * SCALE_M;
      dummyM.makeTranslation(cWorldX, TRACK_Y + 0.048, -0.08);
      countDotInst.setMatrixAt(i, dummyM);
    }
    countDotInst.instanceMatrix.needsUpdate = true;

    // Telemetry readout
    xEl.textContent = `${simX.toFixed(2)} m`;
    vEl.textContent = `${simV.toFixed(2)} m/s`;
    dotsEl.textContent = `${rawDots.length} 点 (${countPts.length} 计数)`;
    if (countPts.length >= 3) {
      const k = countPts.length - 2;
      const vn = (countPts[k + 1].x - countPts[k - 1].x) / 0.2;
      vnEl.textContent = `${vn.toFixed(2)} m/s`;
    } else {
      vnEl.textContent = "--";
    }
  }

  function stepPhysics(dt) {
    if (!simRunning) return;
    const sub = 4;
    const h = Math.min(dt, 0.033) / sub;
    for (let s = 0; s < sub; s++) {
      const a = accelAt(simT);
      simV = Math.max(0, simV + a * h);
      simX += simV * h;
      simT += h;

      while (simT >= nextDotT && rawDots.length < MAX_DOTS) {
        const pt = { t: nextDotT, x: simX, v: simV };
        rawDots.push(pt);
        if ((rawDots.length - 1) % 5 === 0 && countPts.length < 28) {
          countPts.push(pt);
        }
        nextDotT += 0.02; // exact 50 Hz!
      }

      if (simX >= MAX_X_M || (APPARATUS_MODES[modeIdx].id === "decel" && simV <= 0.02)) {
        simX = clamp(simX, 0, MAX_X_M);
        simRunning = false;
        runBtn.textContent = "▶ 重新释放打点";
        stage.setContinuous(false);
        break;
      }
    }
    syncAssembly();
  }

  function resetSim({ preRun = false } = {}) {
    simRunning = false;
    simT = 0;
    simX = 0;
    simV = APPARATUS_MODES[modeIdx].v0;
    nextDotT = 0;
    rawDots.length = 0;
    countPts.length = 0;
    hideAllDots();

    if (preRun) {
      // Pre-run 0.92s of authentic 50 Hz motion so initial inspection immediately reveals stamped dots & kinematics
      simRunning = true;
      for (let i = 0; i < 46; i++) stepPhysics(0.02);
      simRunning = false;
    }
    syncAssembly();
    stage.setContinuous(false);
    stage.wake();
    runBtn.textContent = "▶ 释放小车打点";
  }

  const stage = createHomologousStage({
    host: hostEl,
    initialReveal: currentReveal,
    initialMode: viewMode,
    ortho: true,
    creaseLo: 0.2,
    creaseHi: 0.44,
    depthScale: 0.9,
    realInk: 0.05,
    gridShow: true,
    defaultView: APPARATUS_ANGLES[0],
    onBeforeRender: (dt) => stepPhysics(dt),
  });

  stage.scene.add(bench);
  stage.registerObject(bench);

  function setMode(nextMode) {
    viewMode = nextMode;
    stage.setMode(nextMode);
    container.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("is-on", b.dataset.mode === nextMode));
    container.querySelector("[data-dial-wrap]").classList.toggle("is-muted", nextMode !== "dial");
  }

  function setReveal(val) {
    currentReveal = val;
    revSlider.value = String(val);
    if (viewMode !== "dial") setMode("dial");
    stage.setReveal(val);
    container.querySelectorAll("[data-rev-preset]").forEach((b) => {
      b.classList.toggle("is-on", Math.abs(Number(b.dataset.revPreset) - val) < 0.08);
    });
  }

  function applyAngle(id) {
    const a = APPARATUS_ANGLES.find((x) => x.id === id) || APPARATUS_ANGLES[0];
    activeAngleId = a.id;
    container.querySelectorAll("[data-ang]").forEach((b) => b.classList.toggle("is-on", b.dataset.ang === a.id));
    stage.setOrtho(a.ortho);
    stage.setView(a);
  }

  function selectKinMode(idx) {
    modeIdx = idx;
    const m = APPARATUS_MODES[idx];
    kmDesc.textContent = m.desc;
    container.querySelectorAll("[data-km]").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.km) === idx));
    resetSim({ preRun: true });
    onStatus?.(`同源实验仪器：50 Hz 打点计时器 · 模式「${m.label}」（在任意显影态下实时运行）`);
  }

  runBtn.addEventListener("click", () => {
    resetSim({ preRun: false });
    simRunning = true;
    runBtn.textContent = "打点运行中…";
    stage.setContinuous(true);
  });
  container.querySelector("[data-reset-sim]").addEventListener("click", () => resetSim({ preRun: false }));
  container.querySelectorAll("[data-km]").forEach((b) => b.addEventListener("click", () => selectKinMode(Number(b.dataset.km))));
  container.querySelectorAll("[data-ang]").forEach((b) => b.addEventListener("click", () => applyAngle(b.dataset.ang)));
  container.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  revSlider.addEventListener("input", () => setReveal(Number(revSlider.value)));
  container.querySelectorAll("[data-rev-preset]").forEach((b) => b.addEventListener("click", () => setReveal(Number(b.dataset.revPreset))));
  container.querySelectorAll("[data-part-pills] [data-mkey]").forEach((b) => {
    b.addEventListener("click", () => {
      container.querySelectorAll("[data-part-pills] [data-mkey]").forEach((x) => x.classList.toggle("is-on", x === b));
      stage.setHighlightedMaterial(b.dataset.mkey || null);
    });
  });

  selectKinMode(0);
  setMode(viewMode);
  if (payload.reveal !== undefined) setReveal(payload.reveal);

  return {
    getStage: () => stage,
    runSimulation() { runBtn.click(); },
    setMode,
    setReveal,
    dispose() {
      stage.dispose();
    },
  };
}
