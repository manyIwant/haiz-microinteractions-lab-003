/**
 * HAIZ Lab 003 · Single-Source-of-Truth Homologous Rendering Engine
 *
 * Eliminates Lab 002's two-layer fake-box + real-GLB mismatch completely.
 * Renders ONE real 3D HAIZ asset through a unified 3-pass WebGL2 pipeline:
 *   Pass 1 (rtPBR) : Real PBR materials, shadows, and Khronos-neutral daylight / studio light
 *   Pass 2 (rtND)  : Exact same scene + camera -> View-space normals (RGB), Semantic Material ID (A),
 *                    and hardware DepthTexture (supports alpha-tested real Terminalia foliage!)
 *   Pass 3 (Comp)  : Synthesizes 3 pixel-locked expressive states from ONE continuous axis [0..1]:
 *                      0.00 = Pure Monochrome Hairline Blueprint (2-tier silhouettes + creases + material seams)
 *                      0.50 = Architectural Paper-Clay Maquette (warm sculptural shading + crisp ink contours)
 *                      1.00 = Full Authentic HAIZ PBR Materiality (0.00px registration drift!)
 *
 * Supports 4 live homologous inspection modes on the EXACT SAME 3D geometry:
 *   - 'dial'     : Global continuous morph 0% -> 100%
 *   - 'sweep'    : Horizontal spatial wavefront (Hairline Ink | Clay Band | Real PBR)
 *   - 'loupe'    : Circular optical drafting lens revealing real materiality under pointer
 *   - 'triptych' : Live 3-zone side-by-side strip (Ink | Clay | Real PBR) on the same orbiting object
 *
 * Strictly demand-driven (Hairline Rule 07): sleeps at 0% GPU/CPU once camera, reveal & kinematics settle.
 */

import * as THREE from "../../vendor/three/three.module.min.js";
import { makeSpring, stepSpring, SPRING_PRESETS, clamp } from "./motion.js";

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Encodes View-Space Normal in RGB and Semantic Material ID / Highlight Flag in Alpha
function makeNormalIdMaterial({ matId = 0.25, highlighted = false, map = null, alphaTest = 0, doubleSide = true } = {}) {
  const packedA = highlighted ? 0.99 : clamp(0.12 + matId * 0.74, 0.12, 0.86);
  const mat = new THREE.ShaderMaterial({
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uMatA: { value: packedA },
      uMap: { value: map },
      uUseAlpha: { value: map && alphaTest > 0 ? 1.0 : 0.0 },
      uAlphaTest: { value: alphaTest },
    },
    vertexShader: /* glsl */ `
      varying vec3 vVN;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 n = normal;
        #ifdef USE_INSTANCING
          mat3 im = mat3(instanceMatrix);
          n = normalize(im * n);
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        #else
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
        #endif
        vVN = normalize(normalMatrix * n);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMatA;
      uniform sampler2D uMap;
      uniform float uUseAlpha;
      uniform float uAlphaTest;
      varying vec3 vVN;
      varying vec2 vUv;
      void main() {
        if (uUseAlpha > 0.5) {
          float a = texture2D(uMap, vUv).a;
          if (a < uAlphaTest) discard;
        }
        vec3 n = normalize(vVN);
        if (!gl_FrontFacing) n = -n;
        gl_FragColor = vec4(n * 0.5 + 0.5, uMatA);
      }
    `,
  });
  return mat;
}

const HOMOLOGOUS_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tPBR;
  uniform sampler2D tND;
  uniform sampler2D tDepth;
  uniform vec2 uTexel;
  uniform vec2 uRes;
  uniform float uNear;
  uniform float uFar;
  uniform float uOrtho;

  uniform int uMode;          // 0=dial, 1=sweep, 2=loupe, 3=triptych
  uniform float uReveal;      // [0..1] global dial
  uniform float uSplit;       // [0..1] horizontal sweep position
  uniform vec2 uLoupe;        // [0..1] loupe center UV
  uniform float uLoupeR;      // loupe radius in screen height fraction

  uniform vec3 uPaper;        // Light paper or dark obsidian canvas
  uniform vec3 uInk;          // Primary silhouette ink
  uniform vec3 uInkDim;       // Interior crease / material seam ink
  uniform vec3 uClayLit;      // Warm clay maquette sunlit tone
  uniform vec3 uClayShade;    // Warm clay maquette shadow tone
  uniform vec3 uAccent;       // Semantic highlight ink (Hairline Rule 04)
  uniform float uIsDark;

  uniform float uCreaseLo;    // Normal discontinuity low threshold
  uniform float uCreaseHi;    // Normal discontinuity high threshold
  uniform float uDepthScale;  // Depth edge sensitivity
  uniform float uRealInk;     // Residual subtle ink in full PBR (0..0.15)
  uniform float uGridShow;    // Subtle drafting coordinate datum on empty paper

  varying vec2 vUv;

  float linearZ(float d) {
    if (uOrtho > 0.5) {
      return uNear + d * (uFar - uNear);
    }
    return (uNear * uFar) / max(1e-5, (uFar - d * (uFar - uNear)));
  }

  vec3 khronosNeutral(vec3 c) {
    const float sc = 0.76;
    const float ds = 0.14;
    float x = min(c.r, min(c.g, c.b));
    float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
    c = max(c - off, 0.0);
    float pk = max(c.r, max(c.g, c.b));
    if (pk < sc) return c;
    float d = 1.0 - sc;
    float np = 1.0 - d * d / (pk + d - sc);
    c *= np / pk;
    float g = 1.0 - 1.0 / (ds * (pk - np) + 1.0);
    return mix(c, vec3(np), g);
  }

  vec3 toSRGB(vec3 c) {
    return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }

  float hash12(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec4 ndC = texture2D(tND, vUv);
    float dC = texture2D(tDepth, vUv).x;
    bool isObj = ndC.a > 0.04;
    bool isHi = ndC.a > 0.94;

    // 4-neighbor + diagonal architectural sampling at 1.15px radius
    vec2 o = uTexel * 1.18;
    vec4 ndL = texture2D(tND, vUv + vec2(-o.x,  0.0));
    vec4 ndR = texture2D(tND, vUv + vec2( o.x,  0.0));
    vec4 ndU = texture2D(tND, vUv + vec2( 0.0,  o.y));
    vec4 ndD = texture2D(tND, vUv + vec2( 0.0, -o.y));

    vec4 ndUL = texture2D(tND, vUv + vec2(-o.x,  o.y));
    vec4 ndUR = texture2D(tND, vUv + vec2( o.x,  o.y));
    vec4 ndDL = texture2D(tND, vUv + vec2(-o.x, -o.y));
    vec4 ndDR = texture2D(tND, vUv + vec2( o.x, -o.y));

    float zC = linearZ(dC);
    float zL = linearZ(texture2D(tDepth, vUv + vec2(-o.x,  0.0)).x);
    float zR = linearZ(texture2D(tDepth, vUv + vec2( o.x,  0.0)).x);
    float zU = linearZ(texture2D(tDepth, vUv + vec2( 0.0,  o.y)).x);
    float zD = linearZ(texture2D(tDepth, vUv + vec2( 0.0, -o.y)).x);

    // 1. Exterior object-vs-background silhouette (crispest primary contour!)
    float aMax = max(ndC.a, max(max(ndL.a, ndR.a), max(ndU.a, ndD.a)));
    float aMin = min(ndC.a, min(min(ndL.a, ndR.a), min(ndU.a, ndD.a)));
    float bgSil = smoothstep(0.02, 0.08, step(0.04, aMax) - step(0.04, aMin));

    // 2. Internal occlusion depth jump (where nearer building wing / branch crosses behind one!)
    float zRef = max(1.0, min(zC, min(min(zL, zR), min(zU, zD))));
    float zDiff = max(max(abs(zC - zL), abs(zC - zR)), max(abs(zC - zU), abs(zC - zD)));
    float zLap = abs(zL + zR - 2.0 * zC) + abs(zU + zD - 2.0 * zC);
    float normDepthJump = (uOrtho > 0.5) ? (zDiff / (uFar - uNear) * 140.0) : (zDiff / zRef * 14.0);
    float normLap = (uOrtho > 0.5) ? (zLap / (uFar - uNear) * 90.0) : (zLap / zRef * 9.0);
    float depthSil = smoothstep(0.45 * uDepthScale, 1.35 * uDepthScale, max(normDepthJump, normLap)) * step(0.04, aMax);

    float silEdge = max(bgSil, depthSil);

    // 3. View-space normal architectural crease (roof ridges, portico eaves, mullions, mechanical edges)
    vec3 nC = normalize(ndC.rgb * 2.0 - 1.0);
    float nJump = 0.0;
    if (isObj) {
      float d1 = ndL.a > 0.04 ? (1.0 - dot(nC, normalize(ndL.rgb * 2.0 - 1.0))) : 0.0;
      float d2 = ndR.a > 0.04 ? (1.0 - dot(nC, normalize(ndR.rgb * 2.0 - 1.0))) : 0.0;
      float d3 = ndU.a > 0.04 ? (1.0 - dot(nC, normalize(ndU.rgb * 2.0 - 1.0))) : 0.0;
      float d4 = ndD.a > 0.04 ? (1.0 - dot(nC, normalize(ndD.rgb * 2.0 - 1.0))) : 0.0;
      float d5 = ndUL.a > 0.04 ? (1.0 - dot(nC, normalize(ndUL.rgb * 2.0 - 1.0))) : 0.0;
      float d6 = ndDR.a > 0.04 ? (1.0 - dot(nC, normalize(ndDR.rgb * 2.0 - 1.0))) : 0.0;
      float d7 = ndUR.a > 0.04 ? (1.0 - dot(nC, normalize(ndUR.rgb * 2.0 - 1.0))) : 0.0;
      float d8 = ndDL.a > 0.04 ? (1.0 - dot(nC, normalize(ndDL.rgb * 2.0 - 1.0))) : 0.0;
      nJump = max(max(max(d1, d2), max(d3, d4)), 0.72 * max(max(d5, d6), max(d7, d8)));
    }
    float creaseEdge = smoothstep(uCreaseLo, uCreaseHi, nJump);

    // 4. Semantic material seam (window frame vs glass, terracotta tile vs facade stone!)
    float matJump = 0.0;
    if (isObj && aMin > 0.04) {
      matJump = max(max(abs(ndC.a - ndL.a), abs(ndC.a - ndR.a)), max(abs(ndC.a - ndU.a), abs(ndC.a - ndD.a)));
    }
    float matEdge = smoothstep(0.035, 0.075, matJump);

    // Semantic highlight neighbor boost (Hairline Rule 04: highlight only selected structural family)
    float hiNear = max(ndC.a, max(max(ndL.a, ndR.a), max(ndU.a, ndD.a))) > 0.94 ? 1.0 : 0.0;
    // Soft botanical foliage pen weight (matA == 0.89 reserved for delicate organic canopy ink!)
    bool isFoliage = abs(ndC.a - 0.89) < 0.025;
    float silAlpha = isFoliage ? 0.56 : (uIsDark > 0.5 ? 0.84 : 0.95);
    float crAlpha  = isFoliage ? 0.22 : 0.64;

    vec3 primaryInk = mix(uInk, uAccent, hiNear);
    vec3 detailInk  = mix(uInkDim, uAccent, hiNear * 0.88);

    // Subtle paper drafting coordinate grid on empty background in blueprint mode
    vec3 paperBg = uPaper;
    if (!isObj && uGridShow > 0.5) {
      vec2 g = abs(fract(gl_FragCoord.xy / 44.0 - 0.5) - 0.5) / (1.0 / 44.0);
      float gLine = 1.0 - smoothstep(0.0, 1.0, min(g.x, g.y));
      paperBg = mix(uPaper, uInkDim, gLine * (uIsDark > 0.5 ? 0.09 : 0.055));
    }

    // ==================== STATE A (t = 0.0): PURE MONOCHROME HAIRLINE BLUEPRINT ====================
    // Hairline Rule 06: solid object faces are opaque paper (back lines hidden!), bright outer sil, dim inner crease
    vec3 blueprintCol = paperBg;
    if (isObj) {
      // Subtle paper face separation (barely perceptible lift on top planes so volumes read effortlessly)
      float planeLift = clamp(nC.y * 0.5 + 0.5, 0.0, 1.0);
      blueprintCol = mix(uPaper, uPaper * (uIsDark > 0.5 ? 1.12 : 0.986), (1.0 - planeLift) * 0.65);
    }
    blueprintCol = mix(blueprintCol, detailInk, clamp(max(creaseEdge * crAlpha, matEdge * 0.42), 0.0, 1.0));
    blueprintCol = mix(blueprintCol, primaryInk, silEdge * silAlpha);

    // ==================== STATE B (t = 0.5): ARCHITECTURAL CLAY MAQUETTE ====================
    vec4 pbrRaw = texture2D(tPBR, vUv);
    vec3 pbrLin = pbrRaw.rgb;
    vec3 pbrTone = toSRGB(clamp(khronosNeutral(pbrLin * 1.04), 0.0, 1.0));
    float pbrLum = dot(pbrTone, vec3(0.299, 0.587, 0.114));

    vec3 keyDir = normalize(vec3(0.42, 0.72, 0.55));
    float ndl = isObj ? clamp(dot(nC, keyDir) * 0.55 + 0.45, 0.0, 1.0) : 1.0;
    float clayLight = mix(ndl, clamp(pbrLum * 1.08 + 0.08, 0.0, 1.0), 0.42);
    vec3 clayCol = isObj ? mix(uClayShade, uClayLit, smoothstep(0.12, 0.92, clayLight)) : mix(paperBg, uClayLit, uIsDark > 0.5 ? 0.0 : 0.25);
    if (isHi) {
      clayCol = mix(clayCol, uAccent, uIsDark > 0.5 ? 0.24 : 0.14);
    }
    // Gentle diagonal dry-pen shadow hatching on deep shadowed faces in Maquette mode
    if (isObj && ndl < 0.36) {
      float hWave = smoothstep(0.68, 0.92, abs(fract((gl_FragCoord.x + gl_FragCoord.y) / 6.5) - 0.5) * 2.0);
      float hMask = smoothstep(0.36, 0.16, ndl);
      clayCol = mix(clayCol, uInkDim, hWave * hMask * 0.14);
    }
    clayCol = mix(clayCol, detailInk, clamp(max(creaseEdge * 0.48, matEdge * 0.32), 0.0, 1.0));
    clayCol = mix(clayCol, primaryInk, silEdge * 0.82);

    // ==================== STATE C (t = 1.0): REAL HAIZ PBR MATERIALITY ====================
    vec3 realBg = uIsDark > 0.5
      ? mix(vec3(0.062, 0.072, 0.092), vec3(0.11, 0.128, 0.16), smoothstep(0.0, 1.0, vUv.y))
      : mix(vec3(0.925, 0.935, 0.945), vec3(0.845, 0.892, 0.935), smoothstep(0.15, 0.95, vUv.y));
    vec3 realCol = isObj ? pbrTone : realBg;
    if (isHi) {
      // Crisp semantic accent outline on highlighted real material without tinting its real texture
      realCol = mix(realCol, uAccent, max(silEdge * 0.88, creaseEdge * 0.55));
    } else if (uRealInk > 0.001) {
      realCol = mix(realCol, uInk, silEdge * uRealInk);
    }

    // ==================== SPATIAL / GLOBAL EXPRESSION FIELD t in [0..1] ====================
    float t = uReveal;
    float guideLine = 0.0;

    if (uMode == 1) {
      // Horizontal homologous wavefront: left = pure Hairline ink, middle band = clay maquette, right = real PBR
      float band = 0.09;
      t = smoothstep(uSplit - band, uSplit + band, vUv.x);
      float dLine = abs(vUv.x - uSplit) * uRes.x;
      guideLine = 1.0 - smoothstep(0.5, 1.35, dLine);
    } else if (uMode == 2) {
      // Optical drafting loupe: inside lens = real PBR with clay rim, outside = pure monochrome Hairline
      float asp = uRes.x / max(1.0, uRes.y);
      vec2 dv = (vUv - uLoupe) * vec2(asp, 1.0);
      float dist = length(dv);
      t = 1.0 - smoothstep(uLoupeR * 0.62, uLoupeR, dist);
      float ringD = abs(dist - uLoupeR) * uRes.y;
      guideLine = 1.0 - smoothstep(0.7, 1.65, ringD);
    } else if (uMode == 3) {
      // 3-zone live triptych strip on the EXACT same live orbiting 3D object
      t = vUv.x < 0.3333 ? 0.0 : (vUv.x < 0.6666 ? 0.5 : 1.0);
      float g1 = 1.0 - smoothstep(0.5, 1.35, abs(vUv.x - 0.3333) * uRes.x);
      float g2 = 1.0 - smoothstep(0.5, 1.35, abs(vUv.x - 0.6666) * uRes.x);
      guideLine = max(g1, g2);
    }

    // Continuous 2-segment interpolation: 0.0 -> 0.5 (Ink -> Clay) -> 1.0 (Clay -> Real PBR)
    vec3 outCol = t <= 0.5
      ? mix(blueprintCol, clayCol, smoothstep(0.0, 1.0, t * 2.0))
      : mix(clayCol, realCol, smoothstep(0.0, 1.0, (t - 0.5) * 2.0));

    // Crisp hairline divider / loupe optical ring
    if (guideLine > 0.01) {
      vec3 gCol = uMode == 2 ? uAccent : uInk;
      outCol = mix(outCol, gCol, guideLine * 0.72);
    }

    // Ultra-subtle film dither to prevent gradient banding
    outCol += (hash12(gl_FragCoord.xy) - 0.5) * 0.005;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
  }
`;

export function createHomologousStage({
  host,
  initialReveal = 0.0,
  initialMode = "dial",
  ortho = true,
  creaseLo = 0.22,
  creaseHi = 0.48,
  depthScale = 1.0,
  realInk = 0.06,
  gridShow = true,
  defaultView = { az: 45, el: 30, dist: 160, span: 120, tx: 0, ty: 0, tz: 0 },
  onBeforeRender = null,
}) {
  host.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.className = "homo-canvas";
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();

  // Balanced architectural daylight rig (re-tinted subtly in dark theme)
  const hemi = new THREE.HemisphereLight(0xf6f8ff, 0xddd4c6, 1.38);
  const sun = new THREE.DirectionalLight(0xfff4e2, 2.05);
  sun.position.set(110, 165, 115);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  const fill = new THREE.DirectionalLight(0xcbe0f7, 0.65);
  fill.position.set(-120, 65, -90);
  scene.add(hemi, sun, fill);

  let isOrtho = ortho;
  let perspCam = new THREE.PerspectiveCamera(26, 1.25, 0.5, 2200);
  let orthoCam = new THREE.OrthographicCamera(-60, 60, 48, -48, -600, 2200);
  const getActiveCam = () => (isOrtho ? orthoCam : perspCam);

  // Offscreen render targets (100% WebGL2 safe across Metal / ANGLE / SwiftShader)
  const makeRT = (w, h, withDepth) => {
    const opts = {
      minFilter: withDepth ? THREE.NearestFilter : THREE.LinearFilter,
      magFilter: withDepth ? THREE.NearestFilter : THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
    };
    if (withDepth) {
      opts.depthTexture = new THREE.DepthTexture(w, h);
      opts.depthTexture.minFilter = THREE.NearestFilter;
      opts.depthTexture.magFilter = THREE.NearestFilter;
    }
    return new THREE.WebGLRenderTarget(w, h, opts);
  };

  let rtPBR = makeRT(4, 4, false);
  let rtND = makeRT(4, 4, true);

  const compMat = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT,
    fragmentShader: HOMOLOGOUS_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tPBR: { value: rtPBR.texture },
      tND: { value: rtND.texture },
      tDepth: { value: rtND.depthTexture },
      uTexel: { value: new THREE.Vector2(1 / 800, 1 / 600) },
      uRes: { value: new THREE.Vector2(800, 600) },
      uNear: { value: -600 },
      uFar: { value: 2200 },
      uOrtho: { value: isOrtho ? 1.0 : 0.0 },
      uMode: { value: initialMode === "sweep" ? 1 : initialMode === "loupe" ? 2 : initialMode === "triptych" ? 3 : 0 },
      uReveal: { value: initialReveal },
      uSplit: { value: 0.5 },
      uLoupe: { value: new THREE.Vector2(0.5, 0.5) },
      uLoupeR: { value: 0.24 },
      uPaper: { value: new THREE.Color(0xfafaf8) },
      uInk: { value: new THREE.Color(0x14171c) },
      uInkDim: { value: new THREE.Color(0x69717e) },
      uClayLit: { value: new THREE.Color(0xf4f1ea) },
      uClayShade: { value: new THREE.Color(0xd2ccc0) },
      uAccent: { value: new THREE.Color(0x16684c) },
      uIsDark: { value: 0.0 },
      uCreaseLo: { value: creaseLo },
      uCreaseHi: { value: creaseHi },
      uDepthScale: { value: depthScale },
      uRealInk: { value: realInk },
      uGridShow: { value: gridShow ? 1.0 : 0.0 },
    },
  });

  const qScene = new THREE.Scene();
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  qScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));

  // Camera & expression springs
  const camS = {
    az: makeSpring(defaultView.az, SPRING_PRESETS.camera),
    el: makeSpring(defaultView.el, SPRING_PRESETS.camera),
    dist: makeSpring(defaultView.dist, SPRING_PRESETS.camera),
    span: makeSpring(defaultView.span, SPRING_PRESETS.camera),
    tx: makeSpring(defaultView.tx, SPRING_PRESETS.camera),
    ty: makeSpring(defaultView.ty, SPRING_PRESETS.camera),
    tz: makeSpring(defaultView.tz, SPRING_PRESETS.camera),
  };
  const revS = makeSpring(initialReveal, SPRING_PRESETS.reveal);
  const splitS = makeSpring(0.5, SPRING_PRESETS.reveal);
  const loupeX = makeSpring(0.5, SPRING_PRESETS.halo);
  const loupeY = makeSpring(0.5, SPRING_PRESETS.halo);

  let mode = initialMode;
  let width = 1, height = 1, dpr = 1;
  let disposed = false;
  let rafId = 0;
  let lastT = 0;
  let dirty = true;
  let continuousAnim = false;

  // Material registry for Normal+ID pass (maps mesh -> { pbrMat, ndMat, matKey, matId })
  const meshEntries = [];
  const matIdMap = new Map();
  let highlightedMatKey = null;

  function registerObject(root, { customNdFactory = null } = {}) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const pbrMat = obj.material;
      const matName = Array.isArray(pbrMat)
        ? (pbrMat[0]?.name || "multi")
        : (pbrMat?.name || obj.userData.matKey || "solid");
      if (!matIdMap.has(matName)) {
        matIdMap.set(matName, (matIdMap.size + 1) / 16);
      }
      const matId = matIdMap.get(matName);
      let ndMat = null;
      if (customNdFactory) {
        ndMat = customNdFactory(obj, matName, matId);
      }
      if (!ndMat) {
        const single = Array.isArray(pbrMat) ? pbrMat[0] : pbrMat;
        ndMat = makeNormalIdMaterial({
          matId,
          highlighted: highlightedMatKey && matName === highlightedMatKey,
          map: single?.alphaTest > 0 ? single.map : null,
          alphaTest: single?.alphaTest || 0,
          doubleSide: true,
        });
      }
      const baseMatA = ndMat?.uniforms?.uMatA?.value ?? clamp(0.12 + matId * 0.74, 0.12, 0.86);
      obj.userData.__homo = { pbrMat, ndMat, matKey: matName, matId, baseMatA };
      meshEntries.push(obj);
    });
    renderer.shadowMap.needsUpdate = true;
    wake();
  }

  function setHighlightedMaterial(matKey) {
    highlightedMatKey = matKey || null;
    for (const obj of meshEntries) {
      const h = obj.userData.__homo;
      if (!h || !h.ndMat?.uniforms?.uMatA) continue;
      const hi = Boolean(highlightedMatKey && h.matKey === highlightedMatKey);
      h.ndMat.uniforms.uMatA.value = hi ? 0.99 : h.baseMatA;
    }
    wake();
  }

  function syncTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    compMat.uniforms.uIsDark.value = dark ? 1.0 : 0.0;
    if (dark) {
      compMat.uniforms.uPaper.value.set(0x0f1217);
      compMat.uniforms.uInk.value.set(0xf1f4f9);
      compMat.uniforms.uInkDim.value.set(0x8893a6);
      compMat.uniforms.uClayLit.value.set(0x2a303c);
      compMat.uniforms.uClayShade.value.set(0x161a22);
      compMat.uniforms.uAccent.value.set(0x45c496);
      hemi.intensity = 1.05;
      sun.intensity = 1.85;
    } else {
      compMat.uniforms.uPaper.value.set(0xfafaf8);
      compMat.uniforms.uInk.value.set(0x14171c);
      compMat.uniforms.uInkDim.value.set(0x68717e);
      compMat.uniforms.uClayLit.value.set(0xf5f2eb);
      compMat.uniforms.uClayShade.value.set(0xd2ccc0);
      compMat.uniforms.uAccent.value.set(0x16684c);
      hemi.intensity = 1.42;
      sun.intensity = 2.08;
    }
    wake();
  }

  function resize() {
    const w = Math.max(240, Math.round(host.clientWidth || 640));
    const h = Math.max(220, Math.round(host.clientHeight || 480));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === width && h === height && nextDpr === dpr) return;
    width = w;
    height = h;
    dpr = nextDpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const rw = Math.max(4, Math.round(w * dpr));
    const rh = Math.max(4, Math.round(h * dpr));
    rtPBR.dispose();
    rtND.dispose();
    rtPBR = makeRT(rw, rh, false);
    rtND = makeRT(rw, rh, true);
    compMat.uniforms.tPBR.value = rtPBR.texture;
    compMat.uniforms.tND.value = rtND.texture;
    compMat.uniforms.tDepth.value = rtND.depthTexture;
    compMat.uniforms.uTexel.value.set(1 / rw, 1 / rh);
    compMat.uniforms.uRes.value.set(rw, rh);
    wake();
  }

  function updateCamera() {
    const aspect = width / Math.max(1, height);
    const azR = THREE.MathUtils.degToRad(camS.az.x);
    const elR = THREE.MathUtils.degToRad(clamp(camS.el.x, 4, 86));
    const dist = Math.max(2, camS.dist.x);
    const cx = camS.tx.x + dist * Math.cos(elR) * Math.sin(azR);
    const cy = camS.ty.x + dist * Math.sin(elR);
    const cz = camS.tz.x + dist * Math.cos(elR) * Math.cos(azR);

    if (isOrtho) {
      const halfH = Math.max(1.2, camS.span.x * 0.5);
      const halfW = halfH * aspect;
      orthoCam.left = -halfW;
      orthoCam.right = halfW;
      orthoCam.top = halfH;
      orthoCam.bottom = -halfH;
      orthoCam.near = -Math.max(300, dist * 3);
      orthoCam.far = Math.max(600, dist * 6);
      orthoCam.position.set(cx, cy, cz);
      orthoCam.lookAt(camS.tx.x, camS.ty.x, camS.tz.x);
      orthoCam.updateProjectionMatrix();
      compMat.uniforms.uNear.value = orthoCam.near;
      compMat.uniforms.uFar.value = orthoCam.far;
      compMat.uniforms.uOrtho.value = 1.0;
    } else {
      perspCam.aspect = aspect;
      perspCam.near = Math.max(0.15, dist * 0.015);
      perspCam.far = Math.max(800, dist * 12);
      perspCam.position.set(cx, cy, cz);
      perspCam.lookAt(camS.tx.x, camS.ty.x, camS.tz.x);
      perspCam.updateProjectionMatrix();
      compMat.uniforms.uNear.value = perspCam.near;
      compMat.uniforms.uFar.value = perspCam.far;
      compMat.uniforms.uOrtho.value = 0.0;
    }
  }

  function renderFrame(dt) {
    if (onBeforeRender) onBeforeRender(dt, { reveal: revS.x, mode, cam: getActiveCam() });
    updateCamera();
    const cam = getActiveCam();

    compMat.uniforms.uReveal.value = clamp(revS.x, 0, 1);
    compMat.uniforms.uSplit.value = clamp(splitS.x, 0.02, 0.98);
    compMat.uniforms.uLoupe.value.set(clamp(loupeX.x, 0, 1), clamp(loupeY.x, 0, 1));

    // Pass 1: Real PBR
    for (let i = 0; i < meshEntries.length; i++) {
      const m = meshEntries[i];
      m.material = m.userData.__homo.pbrMat;
    }
    renderer.setRenderTarget(rtPBR);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);

    // Pass 2: Normal + MaterialID + Hardware Depth (EXACT SAME SCENE & CAMERA!)
    for (let i = 0; i < meshEntries.length; i++) {
      const m = meshEntries[i];
      m.material = m.userData.__homo.ndMat;
    }
    renderer.setRenderTarget(rtND);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);

    // Restore PBR materials cleanly
    for (let i = 0; i < meshEntries.length; i++) {
      const m = meshEntries[i];
      m.material = m.userData.__homo.pbrMat;
    }

    // Pass 3: Homologous Composite onto Screen
    renderer.setRenderTarget(null);
    renderer.render(qScene, qCam);
    dirty = false;
  }

  function tick(now) {
    rafId = 0;
    if (disposed) return;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;

    let moving = false;
    for (const key of Object.keys(camS)) {
      if (stepSpring(camS[key], dt)) moving = true;
    }
    if (stepSpring(revS, dt)) moving = true;
    if (stepSpring(splitS, dt)) moving = true;
    if (stepSpring(loupeX, dt)) moving = true;
    if (stepSpring(loupeY, dt)) moving = true;

    if (moving || dirty || continuousAnim) {
      renderFrame(dt);
    }
    if (moving || continuousAnim) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (disposed) return;
    dirty = true;
    if (!rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  // Interactive Orbit + Zoom + Sweep Drag + Optical Loupe Tracking
  let dragKind = null; // 'orbit' | 'sweep'
  let downX = 0, downY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    const u = clamp((e.clientX - r.left) / r.width, 0, 1);
    if (mode === "sweep" && Math.abs(u - splitS.x) < 0.06) {
      dragKind = "sweep";
      splitS.t = u;
      splitS.x = u;
      wake();
    } else {
      dragKind = "orbit";
    }
    downX = e.clientX;
    downY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.style.cursor = dragKind === "sweep" ? "ew-resize" : "grabbing";
  });

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const u = clamp((e.clientX - r.left) / r.width, 0, 1);
    const v = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);

    if (mode === "loupe") {
      loupeX.t = u;
      loupeY.t = v;
      wake();
    }

    if (dragKind === "sweep") {
      splitS.t = clamp(u, 0.04, 0.96);
      wake();
      return;
    }
    if (dragKind === "orbit") {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      downX = e.clientX;
      downY = e.clientY;
      camS.az.t -= dx * 0.42;
      camS.el.t = clamp(camS.el.t + dy * 0.34, 8, 84);
      wake();
    } else if (mode === "sweep") {
      canvas.style.cursor = Math.abs(u - splitS.x) < 0.055 ? "ew-resize" : "grab";
    }
  });

  const endDrag = () => {
    dragKind = null;
    canvas.style.cursor = mode === "loupe" ? "crosshair" : "grab";
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.09 : 0.91;
    camS.span.t = clamp(camS.span.t * factor, 4, 460);
    camS.dist.t = clamp(camS.dist.t * factor, 5, 680);
    wake();
  }, { passive: false });

  const ro = new ResizeObserver(() => resize());
  ro.observe(host);

  const mo = new MutationObserver(() => syncTheme());
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  syncTheme();
  resize();

  return {
    scene,
    renderer,
    sun,
    hemi,
    canvas,
    getActiveCam,
    registerObject,
    setHighlightedMaterial,
    wake,
    setContinuous(flag) {
      continuousAnim = Boolean(flag);
      if (continuousAnim) wake();
    },
    setMode(nextMode) {
      mode = nextMode;
      compMat.uniforms.uMode.value = nextMode === "sweep" ? 1 : nextMode === "loupe" ? 2 : nextMode === "triptych" ? 3 : 0;
      canvas.style.cursor = nextMode === "loupe" ? "crosshair" : "grab";
      wake();
    },
    setReveal(val, immediate = false) {
      const c = clamp(val, 0, 1);
      revS.t = c;
      if (immediate) { revS.x = c; revS.v = 0; }
      wake();
    },
    setSplit(val, immediate = false) {
      const c = clamp(val, 0.04, 0.96);
      splitS.t = c;
      if (immediate) { splitS.x = c; splitS.v = 0; }
      wake();
    },
    setLoupe(u, v) {
      loupeX.t = clamp(u, 0, 1);
      loupeY.t = clamp(v, 0, 1);
      wake();
    },
    setOrtho(flag) {
      isOrtho = Boolean(flag);
      wake();
    },
    setView(v, immediate = false) {
      for (const k of ["az", "el", "dist", "span", "tx", "ty", "tz"]) {
        if (v[k] !== undefined) {
          camS[k].t = v[k];
          if (immediate) { camS[k].x = v[k]; camS[k].v = 0; }
        }
      }
      wake();
    },
    setShaderTuning({ creaseLo: cl, creaseHi: ch, depthScale: ds, realInk: ri, gridShow: gs }) {
      if (cl !== undefined) compMat.uniforms.uCreaseLo.value = cl;
      if (ch !== undefined) compMat.uniforms.uCreaseHi.value = ch;
      if (ds !== undefined) compMat.uniforms.uDepthScale.value = ds;
      if (ri !== undefined) compMat.uniforms.uRealInk.value = ri;
      if (gs !== undefined) compMat.uniforms.uGridShow.value = gs ? 1.0 : 0.0;
      wake();
    },
    getState() {
      return {
        mode,
        ortho: isOrtho,
        reveal: +revS.x.toFixed(3),
        split: +splitS.x.toFixed(3),
        az: +camS.az.x.toFixed(1),
        el: +camS.el.x.toFixed(1),
        span: +camS.span.x.toFixed(1),
      };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      rtPBR.dispose();
      rtND.dispose();
      compMat.dispose();
      for (const obj of meshEntries) {
        obj.userData.__homo?.ndMat?.dispose?.();
      }
      renderer.dispose();
    },
  };
}
