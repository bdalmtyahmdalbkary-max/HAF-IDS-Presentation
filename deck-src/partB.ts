import type { El, SlideSpec } from "./types";
import { C, scene, card, chrome, lead, packet, rule, slide, text, title } from "./helpers";

const studies: SlideSpec = slide({
  id: "studies",
  num: 5,
  tag: "الدراسات السابقة",
  transition: "fade",
  els: [
    ...scene("slide-05"),
    ...chrome(5, "الدراسات السابقة"),
    ...title("ثلاث دراسات أساسية + أعمال مساندة حديثة"),
    lead(
      "الأقرب تصميمياً إلى HAF-IDS هو Hore et al. (2024) ببناه متعددة المراحل؛ أما مراجعة Chinnasamy فقد أسّست خطة التقييم، وBerhili عالجت بيئة إنترنت الأشياء.",
      96,
      234,
      1728,
      64,
      20,
      C.soft,
    ),

    ...[
      {
        x: 96,
        w: 548,
        n: "01",
        head: "HORE ET AL. — 2024",
        name: "Deep ResNIDS",
        body: "إطار متعدد المراحل: مصنف + كاشف شذوذ + تمييز ضد العدائية. الأقرب تصميمياً إلى مقترحنا.",
        src: "Computers & Security · 144 (2024)",
        c: C.cyan,
        border: "rgba(22,217,242,0.34)",
      },
      {
        x: 686,
        w: 548,
        n: "02",
        head: "CHINNASAMY ET AL. — 2025",
        name: "مراجعة منهجية",
        body: "استعراض منظّم PRISMA لأساليب التعلم العميق في NIDS: تجهيز البيانات، بنى النماذج، المقاييس.",
        src: "ICT Express · 11(1) (2025)",
        c: C.green,
        border: "rgba(54,230,160,0.34)",
      },
      {
        x: 1276,
        w: 548,
        n: "03",
        head: "BERHILI ET AL. — 2024",
        name: "IDS في إنترنت الأشياء",
        body: "دمج IDS مع التعلم الآلي على أجهزة محدودة الموارد: الخصائص، محدودية الموارد، معدلات الإنذار.",
        src: "Procedia Comp. Sci. · 251 (2024)",
        c: C.blue,
        border: "rgba(22,139,255,0.34)",
      },
    ].flatMap((s): El[] => [
      card(s.x, 314, s.w, 348, { border: s.border, fx: "up" }),
      text(s.x + 30, 334, s.w - 60, 42, [
        { r: [{ t: `${s.n}  `, cl: s.c, mono: true, wt: 700, sz: 15 }, { t: s.head, cl: s.c, mono: true, wt: 600, sz: 13, ls: 0.14 }] },
      ], { align: "right", valign: "center", fx: "fade" }),
      rule(s.x + 30, 386, s.w - 60, "rgba(165,181,200,0.16)"),
      text(s.x + 30, 400, s.w - 60, 92, [{ t: s.name, sz: 27, wt: 800, cl: C.white, lh: 1.3 }], {
        align: "right",
        valign: "start",
        fx: "fade",
      }),
      text(s.x + 30, 496, s.w - 60, 112, [{ t: s.body, sz: 18, cl: C.soft, lh: 1.62 }], {
        align: "right",
        valign: "start",
        fx: "fade",
      }),
      text(s.x + 30, 624, s.w - 60, 30, [{ t: s.src, sz: 13, cl: C.muted, mono: true, latin: true }], {
        align: "right",
        valign: "center",
      }),
    ]),

    text(96, 682, 1000, 36, [{ t: "أعمال مساندة وسّعت المقارنة", sz: 24, wt: 800, cl: C.white }], {
      align: "right",
      valign: "center",
    }),

    card(96, 730, 1728, 130, { fill: "rgba(11,31,56,0.55)", border: "rgba(165,181,200,0.18)", fx: "fade" }),
    ...[
      { x: 1408, w: 380, n: "Pinto et al. (2025)", t: "مراجعة مجموعات بيانات IDS", c: C.cyan },
      { x: 1004, w: 380, n: "Espindola et al. (2026)", t: "التعلم العدائي", c: C.blue },
      { x: 600, w: 380, n: "Bunko et al. (2026)", t: "التعلم الاتحادي", c: C.green },
      { x: 196, w: 380, n: "Ahmed et al. (2026)", t: "الذكاء التوليدي", c: C.cyan },
    ].map((s) => text(s.x, 730, s.w, 130, [
      { t: s.n, sz: 18, wt: 800, cl: C.white, latin: true },
      { t: s.t, sz: 17, cl: s.c, sb: 8 },
    ], { align: "right", valign: "center", fx: "fade" })),

    card(96, 884, 1728, 92, { fill: "rgba(255,107,122,0.07)", border: "rgba(255,107,122,0.34)", fx: "fade" }),
    text(136, 884, 1648, 92, [
      {
        r: [
          { t: "تحذير منهجي  ", cl: C.danger, wt: 800, sz: 17 },
          { t: "نتائج الدراسات لا تُنقل تلقائياً إلينا — الدقة المبلَّغ عنها في Hore مرتبطة بإعدادها التجريبي الخاص.", cl: C.soft, sz: 19 },
        ],
      },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "ثلاث دراسات أساسية: Hore الأقرب تصميمياً، Chinnasamy أسّست خطة التقييم، Berhili حول IoT، وأعمال مساندة حديثة في البيانات والعدائية والاتحادي والتوليدي. نتائج الدراسات لا تنتقل تلقائياً إلى مقترحنا.",
});

const gap: SlideSpec = slide({
  id: "gap",
  num: 6,
  tag: "الفجوة البحثية",
  tagColor: C.cyan,
  transition: "fade",
  els: [
    ...scene("slide-06", "both"),
    ...chrome(6, "الفجوة البحثية"),
    ...title("ما الذي لم تحسمه الدراسات السابقة؟"),

    text(96, 246, 700, 30, [{ t: "WHAT EXISTS · ما هو متوفر", sz: 13, cl: C.muted, mono: true, latin: true, ls: 0.22 }], {
      align: "right",
      valign: "center",
    }),
    text(1024, 246, 800, 30, [{ t: "WHAT IS MISSING · ما نضيفه", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.22 }], {
      align: "right",
      valign: "center",
    }),

    ...[
      { y: 292, t: "كشف التسلل والشذوذ بالعمق في SDN و NIDS و IoT" },
      { y: 430, t: "مراجعات لتجهيز البيانات وبنى النماذج والمقاييس" },
      { y: 568, t: "اتجاهات حديثة: التضليل، الخصوصية، الذكاء التوليدي" },
    ].flatMap((b): El[] => [
      card(96, b.y, 700, 118, { fill: "rgba(11,31,56,0.50)", border: "rgba(165,181,200,0.20)", fx: "up" }),
      text(130, b.y, 632, 118, [{ t: b.t, sz: 20, cl: C.soft, lh: 1.5 }], { align: "right", valign: "center", fx: "fade" }),
    ]),

    { k: "line", x: 818, y: 292, w: 1, h: 470, fill: "rgba(22,217,242,0.22)", decor: true },
    { k: "dot", x: 806, y: 470, w: 26, h: 26, fill: C.cyan, border: C.bg, bw: 5, decor: true },

    ...[
      { y: 292, t: "تصميم هجين يدمج مخرجاته في درجة خطورة موحدة", c: C.cyan },
      { y: 430, t: "معالجة صريحة لعدم توازن الفئات بأوزان عكسية", c: C.green },
      { y: 568, t: "خطة تقييم موسعة: تعميم، تغيّر زمني، متانة، تفسير", c: C.blue },
    ].flatMap((b): El[] => [
      card(846, b.y, 978, 118, { fill: "rgba(22,217,242,0.06)", border: b.c, fx: "up" }),
      text(880, b.y, 910, 118, [{ t: b.t, sz: 21, wt: 600, cl: C.white, lh: 1.5 }], {
        align: "right",
        valign: "center",
        fx: "fade",
      }),
    ]),

    card(96, 716, 1728, 122, { fill: "rgba(11,31,56,0.66)", border: "rgba(22,217,242,0.26)", fx: "fade" }),
    text(140, 716, 1640, 122, [
      {
        r: [
          { t: "GAP STATEMENT  ", cl: C.cyan, wt: 800, sz: 14, mono: true, latin: true },
          { t: "لا يوجد تصميم هجين عام يدمج المصنف وكاشف الشذوذ في درجة خطورة موحدة، مع معالجة صريحة لعدم التوازن وخطة تقييم موسعة.", cl: C.white, sz: 21 },
        ],
      },
    ], { align: "right", valign: "center" }),

    card(96, 858, 1728, 118, { fill: "rgba(255,107,122,0.07)", border: "rgba(255,107,122,0.30)", fx: "fade" }),
    text(140, 858, 1640, 118, [
      { t: "مساهمة تصميمية مقترحة — تحتاج تنفيذاً واختباراً", sz: 23, wt: 800, cl: C.white },
      { t: "ننتقل الآن إلى المنهجية والمعمارية التي تحوّل هذه الفجوة إلى نظام قابل للقياس.", sz: 18, cl: C.soft, sb: 8 },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "الدراسات السابقة غطّت الكشف في بيئات SDN وNIDS وIoT، وأسست مراجعات للتجهيز والمقاييس. الفجوة: لا تصميم هجين عام يدمج المصنف وكاشف الشذوذ في درجة موحدة مع معالجة عدم التوازن وخطة تقييم موسعة. مساهمة تصميمية تحتاج تنفيذاً.",
});

const objectives: SlideSpec = slide({
  id: "objectives",
  num: 7,
  tag: "الأهداف والأسئلة",
  transition: "fade",
  els: [
    ...scene("slide-07"),
    ...chrome(7, "الأهداف والأسئلة"),

    card(96, 118, 1728, 196, {
      fill: "linear-gradient(100deg, rgba(22,217,242,0.13), rgba(8,20,36,0.88))",
      border: "rgba(22,217,242,0.34)",
      accent: C.cyan,
      accentW: 5,
      fx: "up",
    }),
    text(144, 118, 1580, 196, [
      { t: "MAIN OBJECTIVE", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.24 },
      { t: "تصميم نظام ذكي مقترح للكشف عن التسلل والأنشطة غير الطبيعية، بدمج التصنيف الإشرافي وكشف الشذوذ، ومعالجة عدم توازن الفئات، وإنتاج درجة موحدة لخطورة التنبيه.", sz: 25, wt: 800, cl: C.white, lh: 1.55, sb: 12 },
    ], { align: "right", valign: "center", fx: "fade" }),

    text(96, 334, 900, 34, [{ t: "OBJECTIVES · الأهداف الفرعية الخمسة", sz: 13, cl: C.muted, mono: true, latin: true, ls: 0.22 }], {
      align: "right",
      valign: "center",
    }),

    ...[
      { x: 1300, y: 378, w: 524, n: "أ", t: "تحليل خصائص تدفقات الشبكة وتجهيزها لتدريب النماذج", c: C.cyan },
      { x: 736, y: 378, w: 524, n: "ب", t: "اقتراح مكوّن للشذوذ ومعالجة عدم توازن الفئات", c: C.green },
      { x: 172, y: 378, w: 524, n: "ج", t: "دمج المخرجات في درجة خطورة ترتّب التنبيهات", c: C.blue },
    ].flatMap((s): El[] => [
      text(s.x, s.y, s.w, 200, [
        { t: s.n, sz: 44, wt: 900, cl: s.c, display: true },
        { t: s.t, sz: 20, wt: 600, cl: C.white, sb: 10, lh: 1.55 },
      ], { align: "right", valign: "start", fx: "up" }),
      rule(s.x, s.y + 214, s.w, "rgba(165,181,200,0.18)"),
    ]),

    ...[
      { x: 172, y: 632, w: 780, n: "د", t: "خطة تقييم تقيس الأداء لكل فئة مع اختبار التعميم على بيانات مستقلة", c: C.cyan },
      { x: 1044, y: 632, w: 780, n: "هـ", t: "متطلبات تفسير التنبيهات وقياس زمن الاستجابة", c: C.green },
    ].flatMap((s): El[] => [
      text(s.x, s.y, s.w, 170, [
        { t: s.n, sz: 44, wt: 900, cl: s.c, display: true },
        { t: s.t, sz: 20, wt: 600, cl: C.white, sb: 10, lh: 1.55 },
      ], { align: "right", valign: "start", fx: "up" }),
      rule(s.x, s.y + 184, s.w, "rgba(165,181,200,0.18)"),
    ]),

    card(96, 842, 1728, 134, { fill: "rgba(11,31,56,0.55)", border: "rgba(22,217,242,0.22)", fx: "fade" }),
    text(140, 842, 1640, 134, [
      { t: "RESEARCH QUESTION", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.22 },
      { t: "هل يرفع الدمج الهجين القدرة على كشف الهجمات غير المعروفة دون زيادة غير مقبولة في الإنذارات الكاذبة؟", sz: 23, wt: 700, cl: C.white, sb: 10, lh: 1.5 },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "الهدف الرئيسي: نظام ذكي يدمج التصنيف الإشرافي وكشف الشذوذ في درجة خطورة موحدة ترتّب التنبيهات. خمسة أهداف فرعية من أ إلى هـ، وسؤال بحثي واحد يقود التقييم.",
});

const architecture: SlideSpec = slide({
  id: "architecture",
  num: 8,
  tag: "معمارية النظام المقترحة",
  transition: "push",
  els: [
    ...scene("slide-08", "both"),
    ...chrome(8, "معمارية النظام المقترحة"),
    ...title("من تدفق الشبكة إلى قرار التنبيه — ست مراحل مترابطة", { sz: 46 }),
    text(96, 220, 1728, 34, [
      { t: "كل المكوّنات تعمل على خصائص التدفق نفسه — الرسم بالكامل قابل للتعديل في PowerPoint.", sz: 18, cl: C.muted },
    ], { align: "right", valign: "center" }),

    // ---- system boundary -------------------------------------------------
    card(96, 286, 1728, 428, { fill: "rgba(8,20,36,0.55)", border: "rgba(22,217,242,0.26)", dash: true, bw: 2, radius: 24, fx: "fade" }),
    text(1394, 300, 400, 26, [{ t: "HAF-IDS SYSTEM BOUNDARY", sz: 12, cl: C.cyan, mono: true, latin: true, ls: 0.22 }], {
      align: "right",
      valign: "center",
    }),

    // ---- connectors (drawn before nodes) --------------------------------
    {
      k: "flow",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      segs: [
        { p: [1584, 401, 1518, 401], cl: C.muted, arrow: true, w: 2 },
        { p: [1324, 401, 1264, 401], cl: C.muted, arrow: true, w: 2 },
        { p: [1324, 401, 1294, 401, 1294, 609, 1264, 609], cl: C.muted, arrow: true, w: 2 },
        { p: [1010, 401, 986, 401, 986, 472, 950, 472], cl: C.blue, arrow: true, w: 2.5 },
        { p: [1010, 609, 966, 609, 966, 528, 950, 528], cl: C.green, arrow: true, w: 2.5 },
        { p: [730, 500, 682, 500], cl: C.cyan, arrow: true, w: 3 },
        { p: [456, 470, 424, 470, 424, 392, 410, 392], cl: C.danger, arrow: true, w: 2.5 },
        { p: [456, 530, 424, 530, 424, 612, 410, 612], cl: C.green, arrow: true, w: 2.5 },
      ],
      grp: 1,
    },

    // ---- live data packets (each one is a native motion path in the PPTX) ---
    packet([1584, 401, 1264, 401], { cl: C.cyan, dur: 2400, delay: 0 }),
    packet([1584, 401, 1264, 401], { cl: C.cyan, dur: 2400, delay: 1200 }),
    packet([1264, 401, 1030, 401, 1030, 380], { cl: C.blue, dur: 2600, delay: 300, grp: 2 }),
    packet([1264, 609, 1030, 609], { cl: C.green, dur: 2600, delay: 900, grp: 3 }),
    packet([1010, 472, 948, 472], { cl: C.blue, dur: 2000, delay: 600, grp: 2 }),
    packet([1010, 609, 966, 609, 966, 528, 948, 528], { cl: C.green, dur: 2200, delay: 1400, grp: 3 }),
    packet([730, 500, 684, 500], { cl: C.cyan, dur: 1900, delay: 200, grp: 4 }),
    packet([456, 470, 424, 470, 424, 392, 412, 392], { cl: C.danger, dur: 2100, delay: 300, grp: 6 }),
    packet([456, 530, 424, 530, 424, 612, 412, 612], { cl: C.green, dur: 2100, delay: 1100, grp: 6 }),

    // ---- stage 01 + 02 ---------------------------------------------------
    card(1584, 336, 160, 130, { fill: "rgba(11,31,56,0.94)", border: "rgba(165,181,200,0.28)", grp: 1 }),
    text(1594, 336, 140, 130, [
      { t: "01", sz: 12, cl: C.muted, mono: true, latin: true, al: "center" },
      { t: "تدفقات الشبكة", sz: 17, wt: 700, cl: C.white, sb: 10, al: "center" },
      { t: "flow records", sz: 11, cl: C.muted, mono: true, latin: true, sb: 8, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 1 }),

    card(1324, 336, 190, 130, { fill: "rgba(11,31,56,0.94)", border: "rgba(165,181,200,0.28)", grp: 1 }),
    text(1336, 336, 166, 130, [
      { t: "02", sz: 12, cl: C.muted, mono: true, latin: true, al: "center" },
      { t: "المعالجة المسبقة", sz: 17, wt: 700, cl: C.white, sb: 10, al: "center" },
      { t: "clean · extract", sz: 11, cl: C.muted, mono: true, latin: true, sb: 8, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 1 }),

    // ---- dual analysis ---------------------------------------------------
    card(1010, 326, 250, 150, { fill: "rgba(22,139,255,0.16)", border: C.blue, bw: 2, grp: 2 }),
    text(1022, 326, 226, 150, [
      { t: "Random Forest", sz: 21, wt: 800, cl: C.white, al: "center" },
      { t: "p_attack(x)", sz: 13, cl: C.cyan, mono: true, latin: true, sb: 8, al: "center" },
      { t: "مسار إشرافي", sz: 12, cl: C.muted, sb: 6, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 2 }),

    card(1010, 534, 250, 150, { fill: "rgba(54,230,160,0.14)", border: C.green, bw: 2, grp: 3 }),
    text(1022, 534, 226, 150, [
      { t: "Isolation Forest", sz: 21, wt: 800, cl: C.white, al: "center" },
      { t: "a(x) ∈ [0,1]", sz: 13, cl: C.green, mono: true, latin: true, sb: 8, al: "center" },
      { t: "مسار غير إشرافي", sz: 12, cl: C.muted, sb: 6, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 3 }),

    // ---- fusion ----------------------------------------------------------
    card(730, 420, 220, 160, { fill: "rgba(22,217,242,0.16)", border: C.cyan, bw: 2, grp: 4 }),
    text(740, 420, 200, 160, [
      { t: "03 · دمج هجين", sz: 19, wt: 900, cl: C.cyan, al: "center" },
      { t: "Risk = λp + (1−λ)a", sz: 14, cl: C.white, mono: true, latin: true, sb: 10, al: "center" },
      { t: "تطبيع قبل الدمج", sz: 12, cl: C.muted, sb: 8, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 4 }),

    // ---- decision --------------------------------------------------------
    card(456, 436, 222, 128, { fill: "rgba(11,31,56,0.96)", border: "rgba(255,107,122,0.60)", bw: 2, grp: 5 }),
    text(466, 436, 202, 128, [
      { t: "04 · العتبة τ", sz: 19, wt: 900, cl: C.white, al: "center" },
      { t: "Risk ≥ τ ?", sz: 14, cl: C.danger, mono: true, latin: true, sb: 8, al: "center" },
      { t: "قرار التنبيه", sz: 12, cl: C.muted, sb: 6, al: "center" },
    ], { align: "center", valign: "center", fx: "up", grp: 5 }),

    // ---- outputs ---------------------------------------------------------
    card(150, 340, 256, 104, { fill: "rgba(255,107,122,0.10)", border: "rgba(255,107,122,0.50)", bw: 2, grp: 6 }),
    text(164, 340, 228, 104, [
      { t: "ALERT", sz: 19, wt: 800, cl: C.danger, mono: true, latin: true, al: "center" },
      { t: "تنبيه مرتّب + تسجيل", sz: 12, cl: C.soft, sb: 6, al: "center" },
    ], { align: "center", valign: "center", fx: "fade", grp: 6 }),

    card(150, 560, 256, 104, { fill: "rgba(54,230,160,0.10)", border: "rgba(54,230,160,0.45)", bw: 2, grp: 6 }),
    text(164, 560, 228, 104, [
      { t: "NORMAL", sz: 19, wt: 800, cl: C.green, mono: true, latin: true, al: "center" },
      { t: "لا تنبيه", sz: 12, cl: C.soft, sb: 6, al: "center" },
    ], { align: "center", valign: "center", fx: "fade", grp: 6 }),

    // ---- legend ----------------------------------------------------------
    ...[
      { x: 1376, t: "تعلّم إشرافي · RF", c: C.blue },
      { x: 1030, t: "كشف شذوذ · IF", c: C.green },
      { x: 684, t: "دمج موزون", c: C.cyan },
      { x: 338, t: "قرار مقابل العتبة", c: C.danger },
    ].map((l) => text(l.x, 736, 320, 36, [
      { r: [{ t: "■  ", cl: l.c, sz: 13 }, { t: l.t, cl: C.soft, sz: 17 }] },
    ], { align: "right", valign: "center" })),

    text(96, 786, 1728, 56, [
      { t: "المنهج: وصفي تحليلي + تصميمي — نسخة نظرية مقترحة دون تدريب أو محاكاة في هذه المرحلة.", sz: 20, cl: C.muted },
    ], { align: "right", valign: "center" }),

    card(96, 856, 1728, 96, { fill: "rgba(22,217,242,0.06)", border: "rgba(22,217,242,0.22)", fx: "fade" }),
    text(136, 856, 1648, 96, [
      {
        r: [
          { t: "تدفق واحد  ", cl: C.cyan, wt: 800, sz: 16 },
          { t: "→  تنظيف  →  تحليل مزدوج متوازٍ  →  درجة خطورة  →  قرار مقابل العتبة  →  تنبيه مسجَّل", cl: C.white, sz: 19 },
        ],
      },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "معمارية النظام: داخل حدود النظام يمر التدفق بسلسلة. استقبال، معالجة، مساران متوازيان (Random Forest وIsolation Forest)، دمج، مقارنة بالعتبة τ، ثم تنبيه ALERT مرتب أو NORMAL. نسخة نظرية مقترحة.",
});

export const partB: SlideSpec[] = [studies, gap, objectives, architecture];