/**
 * HAIZ Experiment 003 · Homologous Study Data & Authentic Asset Registry
 *
 * Every coordinate, material name, vertex count, and physical formula comes directly from
 * HAIZ's real production assets (Blender architecture.glb, tree.glb + rosettes.bin, Experimentarium phy-mechanics.js).
 */

export const NAV_ITEMS = [
  {
    id: "architecture",
    label: "同源建筑",
    short: "建筑",
    sub: "一号教学楼与府城 26 栋实测坐标",
    hint: "真实 Blender GLB 单源线稿 ↔ 白模 ↔ 材质",
  },
  {
    id: "terminalia",
    label: "同源榄仁",
    short: "榄仁",
    sub: "330k 真实树体 × 10,947 叶簇",
    hint: "板根骨架与四季叶冠的像素级同源显影",
  },
  {
    id: "apparatus",
    label: "同源仪器",
    short: "实验",
    sub: "50 Hz 打点计时器真实运动台",
    hint: "运行中实时切换工程线稿、白模与物理材质",
  },
  {
    id: "gallery",
    label: "线稿检验",
    short: "检验",
    sub: "「只剩黑白线条也能认出海中」",
    hint: "多角度正交线稿与三态同源对照室",
  },
  {
    id: "compare",
    label: "演进对照",
    short: "对照",
    sub: "001 ↔ 002 ↔ 003 动效与架构对比",
    hint: "三代图标实操、60Hz 反转压力测试与示波器",
  },
];

export const ARCHITECTURE_FOCUS = [
  {
    id: "yihao",
    siteNode: "SITE_yihao",
    code: "STUDY 01-A",
    name: "一号教学楼",
    en: "Teaching Block I · 1923 Axis",
    isolate: true,
    note: "完整保留真实 Blender 11 组子网格：对称五层翼楼、1923 红瓦重檐门廊、深灰石材基座与 43,152 顶点铝框窗格。",
    recognition: "仅凭纯黑白线稿中的对称翼楼、中轴挑檐门廊与水平长廊立面韵律，即可辨认海南中学一号教学楼。",
    materials: [
      { key: "Terracotta", label: "红瓦门廊", en: "Terracotta" },
      { key: "Aluminum", label: "窗格框架", en: "Aluminum" },
      { key: "Facade stone", label: "立面石材", en: "Facade stone" },
      { key: "Glass1", label: "蓝灰窗玻", en: "Glass1" },
      { key: "Granite", label: "花岗基座", en: "Granite" },
    ],
    angles: [
      { id: "iso", label: "45° 等距标准", az: 215, el: 28, ortho: true, spanScale: 0.92 },
      { id: "front", label: "北立面测绘", az: 180, el: 10, ortho: true, spanScale: 0.85 },
      { id: "portico", label: "门廊低仰角", az: 196, el: 16, ortho: false, spanScale: 0.72 },
      { id: "plan", label: "屋顶总平", az: 180, el: 82, ortho: true, spanScale: 0.96 },
    ],
  },
  {
    id: "beimen",
    siteNode: "SITE_beimen",
    code: "STUDY 01-B",
    name: "府城北门",
    en: "Fucheng North Gate",
    isolate: true,
    note: "40 万顶点真实琉璃瓦屋顶（Jade）与金色铭牌（Gold），重檐飞角与对称门柱直接从真实 GLB 提取轮廓线。",
    recognition: "三段式琉璃飞檐与对称牌坊柱列在纯线稿下依然是海中北门最鲜明的身份标识。",
    materials: [
      { key: "Jade", label: "绿釉琉璃瓦", en: "Jade" },
      { key: "Gold", label: "金色徽饰", en: "Gold" },
      { key: "Wall", label: "米白柱墙", en: "Wall" },
      { key: "Concrete", label: "基座混凝", en: "Concrete" },
    ],
    angles: [
      { id: "iso", label: "45° 等距标准", az: 222, el: 24, ortho: true, spanScale: 0.9 },
      { id: "front", label: "正立面牌坊", az: 180, el: 8, ortho: true, spanScale: 0.82 },
      { id: "portico", label: "飞檐透视", az: 205, el: 15, ortho: false, spanScale: 0.76 },
      { id: "plan", label: "顶视屋脊", az: 180, el: 82, ortho: true, spanScale: 0.95 },
    ],
  },
  {
    id: "library",
    siteNode: "SITE_library",
    code: "STUDY 01-C",
    name: "图书馆",
    en: "Campus Library · Dome",
    isolate: true,
    note: "标志性立缝金属圆顶（Aluminum 23,240v）、白色水平遮阳外廊与弧形蓝灰玻璃立面，100% 同源渲染。",
    recognition: "顶部金属圆顶与大挑檐水平外廊，在线稿阶段即与教学楼群清晰区分。",
    materials: [
      { key: "Aluminum", label: "金属圆顶", en: "Aluminum" },
      { key: "Glass1", label: "弧形玻璃", en: "Glass1" },
      { key: "Concrete", label: "水平外廊", en: "Concrete" },
      { key: "Wall", label: "主体墙面", en: "Wall" },
    ],
    angles: [
      { id: "iso", label: "45° 等距标准", az: 225, el: 28, ortho: true, spanScale: 0.92 },
      { id: "front", label: "正立面测绘", az: 180, el: 12, ortho: true, spanScale: 0.86 },
      { id: "portico", label: "仰望圆顶", az: 210, el: 18, ortho: false, spanScale: 0.78 },
      { id: "plan", label: "穹顶总平", az: 180, el: 82, ortho: true, spanScale: 0.96 },
    ],
  },
  {
    id: "fengqi",
    siteNode: "SITE_fengqitang_ting",
    code: "STUDY 01-D",
    name: "凤栖堂",
    en: "Fengqitang Pavilion",
    isolate: true,
    note: "绿釉叠瓦攒尖亭顶（Jade）、朱红木构立柱（Red timber）与花岗石台基（Granite），三类语义材质精准分层描边。",
    recognition: "挑檐攒尖亭顶与四周开敞红柱，是砚池畔一眼可辨的人文建筑。",
    materials: [
      { key: "Jade", label: "绿釉亭瓦", en: "Jade" },
      { key: "Red timber", label: "朱红木柱", en: "Red timber" },
      { key: "Granite", label: "石筑台基", en: "Granite" },
    ],
    angles: [
      { id: "iso", label: "45° 等距标准", az: 45, el: 26, ortho: true, spanScale: 1.52 },
      { id: "front", label: "正立面测绘", az: 0, el: 10, ortho: true, spanScale: 1.38 },
      { id: "portico", label: "檐角低仰", az: 32, el: 16, ortho: false, spanScale: 1.15 },
      { id: "plan", label: "攒尖顶视", az: 0, el: 82, ortho: true, spanScale: 1.48 },
    ],
  },
  {
    id: "campus",
    siteNode: null,
    code: "STUDY 01-ALL",
    name: "府城全园 26 栋",
    en: "Fucheng Campus · Unified Coordinates",
    isolate: false,
    note: "完整载入 Blender V3 府城校区全部 26 个 SITE_* 节点：北门、一至四号楼、双连廊、图书馆、科学馆、科技楼、艺术楼、凤栖堂、燕林堂、三座食堂与南门共享统一实测坐标。",
    recognition: "不再用抽象方块替代校园——从北门沿主轴直抵一号楼、二号楼与东西连廊的真实肌理，在黑白线稿总图中完整呈现。",
    materials: [
      { key: "Terracotta", label: "红瓦屋面", en: "Terracotta" },
      { key: "Jade", label: "绿釉亭门", en: "Jade" },
      { key: "Aluminum", label: "圆顶窗格", en: "Aluminum" },
      { key: "Facade stone", label: "建筑石面", en: "Facade stone" },
    ],
    angles: [
      { id: "iso", label: "45° 府城轴测", az: 220, el: 34, ortho: true, spanScale: 0.92 },
      { id: "axis", label: "北门主轴透视", az: 184, el: 22, ortho: false, spanScale: 0.78 },
      { id: "east", label: "东翼图书馆向", az: 128, el: 30, ortho: true, spanScale: 0.92 },
      { id: "plan", label: "实测总平图", az: 180, el: 84, ortho: true, spanScale: 0.96 },
    ],
  },
];

export const TERMINALIA_SEASONS = [
  { id: "autumn", label: "深秋红叶", age: 0.72, leafScale: 1.0, desc: "HAIZ V4 经典红叶物候：大叶榄仁霜降转朱红，叶冠呈标志性水平层塔状展开。" },
  { id: "summer", label: "盛夏浓荫", age: 0.08, leafScale: 1.0, desc: "盛夏热带深绿叶冠：高密度宽卵形叶片形成府城主轴第一重浓荫。" },
  { id: "spring", label: "初春新芽", age: 0.02, leafScale: 0.56, young: 0.75, desc: "新梢初绽阶段：嫩绿与古铜新叶刚刚包裹枝梢，仍可清晰透见枝干层次。" },
  { id: "winter", label: "冬枝骨相", age: 0.95, leafScale: 0.0, desc: "纯树体结构研究：隐藏叶片，仅以 330k 顶点真实树干、分叉水平大枝与板根呈现植物解剖线稿。" },
];

export const TERMINALIA_ANGLES = [
  { id: "iso", label: "45° 榄仁全株", az: 42, el: 20, dist: 38, span: 23, tx: 0.4, ty: 6.4, tz: -0.2, ortho: true },
  { id: "canopy", label: "层状树冠俯视", az: 25, el: 62, dist: 38, span: 25, tx: 0.5, ty: 7.0, tz: -0.2, ortho: true },
  { id: "roots", label: "板根与太湖石", az: 18, el: 14, dist: 16, span: 10.5, tx: 0.2, ty: 2.3, tz: 0.2, ortho: false },
  { id: "low", label: "枝干仰视", az: 132, el: 8, dist: 24, span: 17, tx: 0.4, ty: 6.8, tz: -0.2, ortho: false },
];

export const APPARATUS_MODES = [
  { id: "accel", label: "匀加速直线", a0: 1.35, v0: 0.25, desc: "恒定钩码拉力驱动小车匀加速驶过导轨，纸带点距由密到疏呈等差递增。" },
  { id: "decel", label: "滑行减速", a0: -0.58, v0: 1.45, desc: "赋予初速度后在限位孔与导轨阻力下匀减速滑行，点距由疏变密。" },
  { id: "pulse", label: "变加速冲击", a0: 1.25, v0: 0.35, desc: "时变加速度 a(t)=a₀(0.65+0.55sin2.5t)，直观展示中心差分 vₙ 跟踪瞬时速度。" },
];

export const APPARATUS_ANGLES = [
  { id: "iso", label: "45° 等距实验台", az: 32, el: 28, dist: 14.5, span: 6.4, tx: 0.1, ty: 0.45, tz: 0.0, ortho: true },
  { id: "side", label: "正立面工程图", az: 0, el: 8, dist: 14.5, span: 5.8, tx: 0.0, ty: 0.5, tz: 0.0, ortho: true },
  { id: "top", label: "纸带刻度俯视", az: 0, el: 82, dist: 14.5, span: 6.2, tx: 0.1, ty: 0.3, tz: 0.0, ortho: true },
  { id: "macro", label: "50Hz 振针特写", az: -26, el: 22, dist: 6.2, span: 3.1, tx: -2.2, ty: 0.55, tz: 0.0, ortho: false },
];

export const SEARCH_COMMANDS = [
  { id: "yihao", title: "一号教学楼 · 同源建筑精读", meta: "建筑 · SITE_yihao", study: "architecture", payload: { focus: "yihao", reveal: 0 } },
  { id: "beimen", title: "府城北门 · 绿釉琉璃重檐", meta: "建筑 · SITE_beimen", study: "architecture", payload: { focus: "beimen", reveal: 0 } },
  { id: "library", title: "图书馆 · 金属圆顶与弧窗", meta: "建筑 · SITE_library", study: "architecture", payload: { focus: "library", reveal: 0 } },
  { id: "fengqi", title: "凤栖堂 · 绿瓦朱柱亭构", meta: "建筑 · SITE_fengqitang_ting", study: "architecture", payload: { focus: "fengqi", reveal: 0 } },
  { id: "campus", title: "府城全园 26 栋实测坐标总图", meta: "建筑 · Full Campus", study: "architecture", payload: { focus: "campus", reveal: 0.5 } },
  { id: "tree-ink", title: "百年大叶榄仁树 · 纯黑白植物线稿", meta: "自然 · tree.glb", study: "terminalia", payload: { season: "autumn", reveal: 0 } },
  { id: "tree-winter", title: "大叶榄仁树 · 冬枝骨相解剖", meta: "自然 · 330k 树干", study: "terminalia", payload: { season: "winter", reveal: 0 } },
  { id: "tree-autumn", title: "大叶榄仁树 · V4 深秋红叶全实景", meta: "自然 · 10,947 叶簇", study: "terminalia", payload: { season: "autumn", reveal: 1 } },
  { id: "ticker-ink", title: "50 Hz 打点计时器 · 工程线稿实验", meta: "仪器 · phy-mechanics", study: "apparatus", payload: { reveal: 0 } },
  { id: "ticker-real", title: "50 Hz 打点计时器 · 黄铜与榉木实景", meta: "仪器 · Real PBR", study: "apparatus", payload: { reveal: 1 } },
  { id: "gallery", title: "多角度黑白线稿检验室", meta: "检验 · 只剩线条认海中", study: "gallery", payload: {} },
  { id: "compare", title: "001 ↔ 002 ↔ 003 演进与动效对照", meta: "对照 · 60Hz 压测", study: "compare", payload: {} },
];
