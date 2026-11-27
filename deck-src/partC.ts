import type { El, SlideSpec } from "./types";
import { C, scene, card, chrome, kicker, packet, pill, rule, slide, text, title } from "./helpers";

const journey: SlideSpec = slide({
  id: "journey",
  num: 9,
  tag: "آلية العمل — المركز البصري",
  transition: "fade",
  els: [
    ...scene("slide-09", "both"),
    ...chrome(9, "آلية العمل — المركز البصري"),
    ...title("رحلة التدفق الواحد: من الشبكة إلى القرار"),
    text(96, 224, 1728, 34, [
      { t: "ست محطات متتابعة على مسار واحد — كل محطة تستقبل مخرج ما قبلها.", sz: 19, cl: C.muted },
    ], { align: "right", valign: "center" }),

    // two detectors up top
    card(1090, 276, 360, 132, { fill: "rgba(22,139,255,0.14)", border: C.blue, bw: 2, fx: "up", grp: 2 }),
    text(1110, 276, 320, 132, [
      { t: "Random Forest · RF", sz: 22, wt: 800, cl: C.white, al: "center" },
      { t: "p_attack(x)", sz: 14, cl: C.cyan, mono: true, latin: true, sb: 8, al: "center" },
    ], { align: "center", valign: "center", fx: "fade", grp: 2 }),
    card(1450, 276, 360, 132, { fill: "rgba(54,230,160,0.13)", border: C.green, bw: 2, fx: "up", grp: 2 }),
    text(1470, 276, 320, 132, [
      { t: "Isolation Forest · IF", sz: 21, wt: 800, cl: C.white, al: "center" },
      { t: "a(x) ∈ [0,1]", sz: 14, cl: C.green, mono: true, latin: true, sb: 8, al: "center" },
    ], { align: "center", valign: "center", fx: "fade", grp: 2 }),

    // timeline rail
    { k: "line", x: 160, y: 512, w: 1600, h: 2, fill: "rgba(165,181,200,0.24)", decor: true },
    { k: "line", x: 160, y: 512, w: 1600, h: 2, fill: "linear-gradient(270deg,#FF6B7A,#16D9F2 42%,rgba(22,139,255,0.5))", decor: true },

    ...[
      { x: 1608, n: "1", t: "استقبال حركة الشبكة", s: "TRAFFIC IN", c: C.muted, grp: 1 },
      { x: 1336, n: "2", t: "التنظيف واستخراج الخصائص", s: "PREPROCESS", c: C.muted, grp: 2 },
      { x: 1064, n: "3", t: "تحليل مزدوج متوازٍ", s: "DUAL ANALYSIS", c: C.cyan, grp: 3 },
      { x: 792, n: "4", t: "دمج هجين", s: "HYBRID FUSION", c: C.cyan, grp: 4 },
      { x: 520, n: "5", t: "تقييم الخطورة", s: "RISK(x)", c: C.blue, grp: 5 },
      { x: 248, n: "6", t: "القرار والمقارنة بـ τ", s: "DECISION", c: C.danger, grp: 6 },
    ].flatMap((s): El[] => [
      { k: "dot", x: s.x + 58, y: 501, w: 24, h: 24, fill: s.c, border: C.bg, bw: 4, decor: true },
      text(s.x, 528, 148, 30, [
        { t: s.n, sz: 14, wt: 700, cl: s.c, mono: true, latin: true, ls: 0.2 },
      ], { align: "center", valign: "center" }),
      text(s.x - 6, 562, 160, 96, [
        { t: s.t, sz: 18, wt: 700, cl: C.white, lh: 1.35, al: "center" },
        { t: s.s, sz: 11, cl: C.muted, mono: true, latin: true, ls: 0.12, sb: 6, al: "center" },
      ], { align: "center", valign: "center", fx: "up", grp: s.grp as El["grp"] }),
    ]),

    // feeds from detectors into step 3
    {
      k: "flow",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      segs: [
        { p: [1270, 408, 1270, 456, 1160, 456], cl: C.blue, arrow: true, w: 2, dash: true },
        { p: [1630, 408, 1630, 456, 1160, 456], cl: C.green, arrow: true, w: 2, dash: true },
        { p: [1120, 456, 1120, 484], cl: C.cyan, arrow: true, w: 2 },
      ],
      grp: 2,
    },

    // live packets: ingress → preprocessing → dual split → fusion → decision
    packet([1810, 512, 1690, 512], { cl: C.cyan, dur: 3000, delay: 0 }),
    packet([1690, 512, 1418, 512], { cl: C.cyan, dur: 2600, delay: 900 }),
    packet([1418, 512, 1160, 512, 1160, 470, 1270, 430], { cl: C.blue, dur: 2600, delay: 300 }),
    packet([1418, 512, 1160, 512, 1160, 470, 1630, 430], { cl: C.green, dur: 2600, delay: 1200 }),
    packet([1270, 408, 1270, 456, 1145, 456], { cl: C.blue, dur: 2200, delay: 600 }),
    packet([1630, 408, 1630, 456, 1145, 456], { cl: C.green, dur: 2200, delay: 1500 }),
    packet([1120, 456, 1120, 512, 900, 512], { cl: C.cyan, dur: 2400, delay: 200 }),
    packet([792, 512, 596, 512], { cl: C.blue, dur: 2200, delay: 500 }),
    packet([596, 512, 400, 512, 400, 560], { cl: C.danger, dur: 2200, delay: 1100 }),
    packet([596, 512, 400, 512, 400, 700], { cl: C.green, dur: 2200, delay: 1700 }),

    // outcomes
    card(96, 720, 830, 190, { fill: "rgba(54,230,160,0.08)", border: "rgba(54,230,160,0.42)", bw: 2, fx: "up", grp: 6 }),
    text(132, 720, 758, 190, [
      { t: "NORMAL", sz: 30, wt: 800, cl: C.green, mono: true, latin: true },
      { t: "درجة الخطورة دون العتبة τ — يُصنَّف التدفق طبيعياً ولا يصدر تنبيه.", sz: 19, cl: C.soft, sb: 10, lh: 1.55 },
    ], { align: "right", valign: "center", fx: "fade", grp: 6 }),

    card(968, 720, 856, 190, { fill: "rgba(255,107,122,0.10)", border: "rgba(255,107,122,0.55)", bw: 2, accent: C.danger, fx: "up", grp: 6 }),
    text(1006, 720, 780, 190, [
      { t: "ALERT", sz: 32, wt: 800, cl: C.danger, mono: true, latin: true },
      { t: "تجاوزت τ — تنبيه مرتّب حسب الخطورة مع الوقت والخصائص المساهمة ومصدر الإشارة.", sz: 19, cl: C.soft, sb: 10, lh: 1.55 },
    ], { align: "right", valign: "center", fx: "fade", grp: 6 }),

    text(96, 934, 1728, 44, [
      { t: "التنبيه يستدعي مراجعة بشرية — لا يثبت وحده وقوع اختراق.", sz: 18, cl: C.muted },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "أهم شريحة: رحلة التدفق. استقبال، تنظيف، تحليل مزدوج: Random Forest يقدّر احتمال الهجوم، Isolation Forest يقيس الشذوذ. يمرران إلى الدمج، ثم تقارن الخطورة بالعتبة τ: ALERT مرتب أو NORMAL. التنبيه يستدعي مراجعة بشرية ولا يثبت وحده وقوع اختراق.",
});

const fusion: SlideSpec = slide({
  id: "fusion",
  num: 10,
  tag: "آلية الدمج والمثال",
  transition: "fade",
  els: [
    ...scene("slide-10"),
    ...chrome(10, "آلية الدمج والمثال"),
    ...title("المعادلة والمثال العددي — وزنان، درجة واحدة"),

    card(96, 226, 1728, 152, {
      fill: "rgba(8,20,36,0.90)",
      border: "rgba(22,217,242,0.45)",
      bw: 2,
      top: "linear-gradient(90deg,#168BFF,#16D9F2 50%,#36E6A0)",
      accentW: 4,
      fx: "fade",
      grp: 1,
    }),
    text(136, 226, 1648, 152, [
      { t: "Risk(x) = λ · p_attack(x) + (1 − λ) · a(x)", sz: 46, wt: 700, cl: C.white, mono: true, latin: true, al: "center", glow: "cyan" },
    ], { align: "center", valign: "center", fx: "fade" }),

    ...[
      { x: 96, w: 552, t: "p_attack(x)", d: "احتمال كون التدفق ضاراً", c: C.blue, b: "rgba(22,139,255,0.40)", bg: "rgba(22,139,255,0.10)" },
      { x: 684, w: 552, t: "a(x)", d: "درجة الشذوذ المطبَّعة [0,1]", c: C.green, b: "rgba(54,230,160,0.40)", bg: "rgba(54,230,160,0.09)" },
      { x: 1272, w: 552, t: "λ   0 ≤ λ ≤ 1", d: "وزن كل مكوّن في الدمج", c: C.cyan, b: "rgba(22,217,242,0.40)", bg: "rgba(22,217,242,0.08)" },
    ].flatMap((b): El[] => [
      card(b.x, 402, b.w, 132, { fill: b.bg, border: b.b, fx: "up", grp: 2 }),
      text(b.x + 30, 402, b.w - 60, 132, [
        { t: b.t, sz: 24, wt: 700, cl: b.c, mono: true, latin: true },
        { t: b.d, sz: 17, cl: C.soft, sb: 8 },
      ], { align: "right", valign: "center", fx: "fade", grp: 2 }),
    ]),

    rule(96, 566, 1728, "rgba(165,181,200,0.20)"),
    kicker("EXAMPLE · CALCULATION (ILLUSTRATIVE)", 96, 582, 1728, { align: "right", sz: 13 }),
    text(96, 618, 1728, 34, [
      { t: "قيم افتراضية لشرح المعادلة فقط — ليست نتائج تجربة", sz: 16, cl: C.muted },
    ], { align: "right", valign: "center" }),

    ...[
      { x: 1272, w: 552, l: "معامل الدمج", v: "λ = 0.60", c: C.cyan },
      { x: 684, w: 552, l: "الكاشف يقدّر", v: "a(x) = 0.80", c: C.green },
      { x: 96, w: 552, l: "المصنّف يقدّر", v: "p_attack = 0.70", c: C.blue },
    ].flatMap((b): El[] => [
      card(b.x, 662, b.w, 142, { fill: "rgba(11,31,56,0.80)", border: b.c, bw: 1.5, fx: "up", grp: 3 }),
      text(b.x + 30, 662, b.w - 60, 142, [
        { t: b.l, sz: 17, cl: C.muted },
        { t: b.v, sz: 32, wt: 700, cl: b.c, mono: true, latin: true, sb: 8 },
      ], { align: "right", valign: "center", fx: "fade", grp: 3 }),
    ]),

    card(96, 832, 1728, 124, { fill: "rgba(22,217,242,0.09)", border: "rgba(22,217,242,0.48)", bw: 2, fx: "fade", grp: 4 }),
    text(136, 832, 1648, 124, [
      { t: "Risk = 0.60 × 0.70 + 0.40 × 0.80 = 0.74", sz: 40, wt: 700, cl: C.white, mono: true, latin: true, al: "center" },
      { t: "0.74 ≥ τ  →  ALERT", sz: 17, cl: C.danger, mono: true, latin: true, sb: 6, al: "center" },
    ], { align: "center", valign: "center", grp: 4 }),
  ],
  notes:
    "المعادلة: Risk تساوي λ ضرب p_attack زائد (1−λ) ضرب a(x). يجب معايرة كل مكوّن قبل الدمج، والعتبة τ تُحدد من بيانات التحقق. مثال افتراضي: المصنف 0.70 والكاشف 0.80 مع λ = 0.60 فتصبح Risk = 0.74. الأرقام لشرح المعادلة وليست نتائج تجربة فعلية.",
});

const algorithm: SlideSpec = slide({
  id: "algorithm",
  num: 11,
  tag: "الخوارزمية والقرار",
  transition: "fade",
  els: [
    ...scene("slide-11", "both"),
    ...chrome(11, "الخوارزمية والقرار"),
    ...title("خطوات الخوارزمية — من السجل إلى القرار المسجَّل"),

    // ---- left: pseudocode panel, filled top to bottom -------------------
    card(96, 246, 640, 700, { fill: "rgba(5,13,24,0.94)", border: "rgba(22,217,242,0.26)", fx: "fade", grp: 1 }),
    text(126, 268, 580, 26, [{ t: "ALGORITHM · HAF-IDS", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.2 }], {
      align: "left",
      valign: "center",
    }),
    text(126, 302, 580, 392, [
      { t: "1   x_clean ← Preprocess(x)", sz: 16, cl: C.muted, mono: true, latin: true },
      { t: "2   z ← Transform(Features(x_clean))", sz: 16, cl: C.muted, mono: true, latin: true, sb: 16 },
      { t: "3   p_attack ← M.PredictAttack(z)", sz: 16, cl: C.muted, mono: true, latin: true, sb: 16 },
      { t: "4   s ← A.AnomalyScore(z)", sz: 16, cl: C.muted, mono: true, latin: true, sb: 16 },
      { t: "5   a ← Normalize(s)  // [0,1]", sz: 16, cl: C.muted, mono: true, latin: true, sb: 16 },
      { t: "6   Risk ← λ·p_attack + (1−λ)·a", sz: 16, cl: C.white, mono: true, latin: true, sb: 24, wt: 600 },
      { t: "7   if Risk ≥ τ → ALERT", sz: 16, cl: C.danger, mono: true, latin: true, sb: 16, wt: 600 },
      { t: "8       else → NORMAL", sz: 16, cl: C.green, mono: true, latin: true, sb: 10, wt: 600 },
      { t: "9   Store time, source, features", sz: 16, cl: C.muted, mono: true, latin: true, sb: 20 },
      { t: "10  Return Risk, Decision", sz: 16, cl: C.cyan, mono: true, latin: true, sb: 12 },
    ], { valign: "start", align: "left" }),

    rule(126, 664, 580, "rgba(22,217,242,0.22)"),
    text(126, 682, 580, 244, [
      { t: "INPUT · سجل تدفق واحد x وخصائصه", sz: 15, cl: C.soft },
      { t: "OUTPUT · Risk ∈ [0,1] + القرار المسجَّل", sz: 15, cl: C.soft, sb: 18 },
      { t: "UPDATE · عند توفر تسميات مؤكدة فقط", sz: 15, cl: C.soft, sb: 18 },
      { t: "COMPLEXITY · استدعاء نموذج واحد لكل تدفق", sz: 15, cl: C.muted, sb: 18 },
      { t: "LATENCY · حدّ زمني يضبطه زمن استدعاء النموذج", sz: 15, cl: C.muted, sb: 18 },
    ], { valign: "start", align: "right" }),

    // ---- middle: step rail ---------------------------------------------
    { k: "line", x: 772, y: 291, w: 2, h: 408, fill: "rgba(22,217,242,0.22)", decor: true },

    // ---- right: annotated steps ----------------------------------------
    ...[
      { y: 246, n: "01", t: "استقبال سجل التدفق واستخراج الخصائص", c: C.cyan, b: "rgba(165,181,200,0.18)" },
      { y: 348, n: "02", t: "تنظيف البيانات وتطبيق المعاملات", c: C.cyan, b: "rgba(165,181,200,0.18)" },
      { y: 450, n: "03", t: "تقدير p_attack(x) من المصنف الإشرافي", c: C.blue, b: "rgba(22,139,255,0.35)" },
      { y: 552, n: "04", t: "قياس s(x) وتطبيعها إلى a(x)", c: C.green, b: "rgba(54,230,160,0.35)" },
      { y: 654, n: "05", t: "حساب Risk ومقارنتها بالعتبة τ", c: C.cyan, b: "rgba(22,217,242,0.40)" },
    ].flatMap((s, i): El[] => [
      card(800, s.y, 1024, 90, { fill: "rgba(11,31,56,0.62)", border: s.b, fx: "up", grp: (2 + i) as El["grp"] }),
      { k: "dot", x: 764, y: s.y + 37, w: 16, h: 16, fill: s.c, border: C.bg, bw: 3, decor: true },
      text(836, s.y, 954, 90, [
        { r: [{ t: `${s.n}  `, cl: s.c, mono: true, wt: 700, sz: 18 }, { t: s.t, cl: C.white, sz: 21 }] },
      ], { align: "right", valign: "center", fx: "fade", grp: (2 + i) as El["grp"] }),
    ]),

    // ---- outcomes: centred, with the recorded risk ----------------------
    card(800, 762, 496, 92, { fill: "rgba(54,230,160,0.09)", border: "rgba(54,230,160,0.42)", fx: "up", grp: 7 }),
    text(816, 762, 464, 92, [
      { r: [{ t: "NORMAL  ", cl: C.green, wt: 800, sz: 21, mono: true, latin: true }, { t: "Risk < τ", cl: C.muted, sz: 16 }] },
    ], { align: "center", valign: "center", fx: "fade", grp: 7 }),
    card(1328, 762, 496, 92, { fill: "rgba(255,107,122,0.10)", border: "rgba(255,107,122,0.55)", fx: "up", grp: 7 }),
    text(1344, 762, 464, 92, [
      { r: [{ t: "ALERT  ", cl: C.danger, wt: 800, sz: 21, mono: true, latin: true }, { t: "Risk ≥ τ", cl: C.muted, sz: 16 }] },
    ], { align: "center", valign: "center", fx: "fade", grp: 7 }),

    card(800, 878, 1024, 68, { fill: "rgba(22,217,242,0.05)", border: "rgba(22,217,242,0.20)", fx: "fade" }),
    text(824, 878, 976, 68, [
      { t: "تحديث النموذج فقط عند توفر تسميات مؤكدة — لتفادي تعلّم ضجيج الإنذارات.", sz: 17, cl: C.muted },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "الخوارزمية: استقبال، تنظيف، تقدير p_attack، قياس s وتطبيعها، حساب Risk، مقارنة بـ τ، ثم ALERT أو NORMAL. المخرجات: درجة الخطورة والقرار، والمدخلات سجل تدفق واحد. تحديث النموذج فقط عند توفر تسميات مؤكدة.",
});

const evaluation: SlideSpec = slide({
  id: "evaluation",
  num: 12,
  tag: "خطة التقييم",
  transition: "fade",
  els: [
    ...scene("slide-12"),
    ...chrome(12, "خطة التقييم"),
    ...title("كيف سنقيس النظام؟ مقاييس، بيانات، وخطة"),
    text(96, 224, 1728, 34, [
      { t: "الدقة وحدها مضللة عند عدم توازن الفئات — لذلك نقيس مجموعة مقاييس معاً.", sz: 19, cl: C.muted },
    ], { align: "right", valign: "center" }),

    ...[
      { x: 1272, w: 552, t: "Precision", d: "صحة التنبيهات الصادرة" },
      { x: 684, w: 552, t: "Recall", d: "نسبة الهجمات المكتشفة" },
      { x: 96, w: 552, t: "F1-Score", d: "التوازن بين الدقة والاستدعاء" },
    ].flatMap((m): El[] => [
      card(m.x, 274, m.w, 138, { fill: "rgba(11,31,56,0.66)", border: "rgba(22,217,242,0.30)", fx: "up", grp: 2 }),
      text(m.x + 30, 286, m.w - 60, 58, [
        { r: [{ t: m.t, cl: C.white, wt: 800, sz: 23, latin: true }, { t: "   " + m.d, cl: C.muted, sz: 16 }] },
      ], { align: "right", valign: "center", fx: "fade", grp: 2 }),
      card(m.x + 30, 352, m.w - 60, 6, { fill: "rgba(165,181,200,0.16)", radius: 999, dash: true, fx: "fade" }),
      text(m.x + 30, 366, m.w - 60, 26, [
        { t: "تُقاس بعد التنفيذ — لا قيم بعد", sz: 13, cl: C.muted, mono: false },
      ], { align: "right", valign: "center", fx: "fade", grp: 2 }),
    ]),

    ...[
      { x: 1272, w: 552, t: "False Pos. Rate", d: "الطبيعي الذي وُسم خطأً", c: C.danger, b: "rgba(255,107,122,0.34)" },
      { x: 684, w: 552, t: "PR-AUC", d: "منحنى الدقة / الاستدعاء", c: C.green, b: "rgba(54,230,160,0.34)" },
      { x: 96, w: 552, t: "Accuracy", d: "مضللة عند عدم التوازن", c: C.muted, b: "rgba(165,181,200,0.24)", strike: true },
    ].flatMap((m): El[] => [
      card(m.x, 430, m.w, 104, { fill: "rgba(11,31,56,0.55)", border: m.b, dash: !!m.strike, fx: "up", grp: 3 }),
      text(m.x + 28, 430, m.w - 56, 104, [
        { r: [{ t: m.t, cl: m.c, wt: 800, sz: 20, latin: true }, { t: "   " + m.d, cl: C.soft, sz: 16 }] },
      ], { align: "right", valign: "center", fx: "fade", grp: 3 }),
    ]),

    card(96, 558, 1728, 128, { fill: "rgba(22,217,242,0.06)", border: "rgba(22,217,242,0.26)", fx: "fade", grp: 4 }),
    text(136, 558, 1180, 128, [
      { t: "DATASETS", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.22 },
      { t: "مجموعات موثقة مع فحص التسميات وتوزيع الفئات قبل أي تدريب.", sz: 21, cl: C.white, sb: 8 },
    ], { align: "right", valign: "center" }),
    ...pill(1016, 592, 178, 44, "UNSW-NB15", C.cyan, { sz: 12 }),
    ...pill(826, 592, 178, 44, "CICIDS2017", C.green, { sz: 12 }),
    ...pill(636, 592, 178, 44, "IoT SETS", C.blue, { sz: 12 }),

    text(96, 710, 900, 34, [{ t: "PLAN · خطوات التنفيذ", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.22 }], {
      align: "right",
      valign: "center",
    }),

    ...[
      { x: 1272, w: 552, n: "01", t: "تقييم كل مكوّن منفرداً ثم النظام الهجين معاً", c: C.cyan },
      { x: 684, w: 552, n: "02", t: "فحص أثر تغيير λ والعتبة τ على الأداء", c: C.blue },
      { x: 96, w: 552, n: "03", t: "تقسيم زمني واختبارات متانة مضبوطة", c: C.green },
    ].flatMap((p): El[] => [
      card(p.x, 752, p.w, 148, { fill: "rgba(11,31,56,0.60)", border: "rgba(165,181,200,0.20)", fx: "up", grp: 5 }),
      text(p.x + 30, 752, p.w - 60, 148, [
        { t: p.n, sz: 15, wt: 700, cl: p.c, mono: true, latin: true, ls: 0.18 },
        { t: p.t, sz: 20, wt: 600, cl: C.white, sb: 10, lh: 1.5 },
      ], { align: "right", valign: "center", fx: "fade", grp: 5 }),
    ]),

    text(96, 918, 1728, 56, [
      { t: "الهدف: دقة موثوقة لكل فئة، لا رقم إجمالي واحد.", sz: 21, wt: 700, cl: C.soft },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "الدقة وحدها مضللة. نقيس Precision وRecall وF1 وFPR وPR-AUC على UNSW-NB15 وCICIDS2017 ومجموعات IoT. الخطة تشمل تقييم كل مكوّن منفرداً، فحص λ وτ، تقسيم زمني، واختبارات متانة. الأشرطة توضيحية للمقاييس وليست نتائج.",
});

export const partC: SlideSpec[] = [journey, fusion, algorithm, evaluation];