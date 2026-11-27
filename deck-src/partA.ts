import type { El, SlideSpec } from "./types";
import { C, scene, arc, backdrop, card, chrome, hlink, kicker, lead, meter, pill, ring, rule, slide, text, title, vlink } from "./helpers";

const cover: SlideSpec = slide({
  id: "cover",
  num: 1,
  tag: "الغلاف",
  transition: "fade",
  els: [
    // cinematic plate: 3D globe + AI core on the left, clean negative space right
    { k: "img", src: "/cinematic/cover-cinematic-backdrop.jpg", x: 0, y: 0, w: 1920, h: 1080, fit: "cover" },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      fill:
        "linear-gradient(90deg, rgba(4,10,20,0.06) 0%, rgba(4,10,20,0.30) 30%, rgba(4,10,20,0.72) 58%, rgba(4,10,20,0.92) 100%)",
    },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      fill:
        "linear-gradient(180deg, rgba(4,10,20,0.74) 0%, rgba(4,10,20,0.08) 24%, rgba(4,10,20,0.14) 72%, rgba(4,10,20,0.88) 100%)",
    },
    ...backdrop("cover", "both"),
    // top rail
    text(96, 50, 620, 30, [{ t: "HAF-IDS · RESEARCH PROPOSAL", sz: 14, cl: C.muted, mono: true, latin: true, ls: 0.28 }], {
      align: "left",
      valign: "center",
    }),
    text(1304, 50, 520, 30, [{ t: "2026 — 2027", sz: 14, cl: C.muted, mono: true, latin: true, ls: 0.28 }], {
      valign: "center",
    }),
    { k: "line", x: 96, y: 88, w: 1728, h: 1, fill: "rgba(165,181,200,0.16)" },

    // headline block (RTL, right side)
    kicker("CYBERSECURITY · MACHINE LEARNING", 820, 132, 1004, { sz: 14 }),
    text(820, 150, 1004, 178, [
      { t: "HAF-IDS", sz: 152, wt: 700, cl: C.white, display: true, latin: true, ls: 0.01, lh: 1.05, glow: "cyan" },
    ], { align: "right", valign: "center", fx: "zoom" }),
    text(820, 336, 1004, 30, [
      { t: "HYBRID AI FRAMEWORK FOR INTRUSION DETECTION", sz: 15, cl: C.cyan, mono: true, latin: true, ls: 0.18 },
    ], { align: "right", valign: "center" }),
    { k: "line", x: 1578, y: 384, w: 246, h: 2, fill: "linear-gradient(270deg,#16D9F2,rgba(22,217,242,0.05))" },
    text(820, 402, 1004, 288, [
      {
        t: "تطوير نظام ذكي للكشف عن التسلل والأنشطة غير الطبيعية في الشبكات باستخدام التعلم الآلي",
        sz: 46,
        wt: 900,
        cl: C.white,
        lh: 1.44,
      },
    ], { align: "right", valign: "start", fx: "up" }),
    text(820, 690, 1004, 34, [
      { t: "إطار هجين يجمع التصنيف الإشرافي وكشف الشذوذ في درجة خطورة موحدة.", sz: 21, cl: C.soft },
    ], { align: "right", valign: "center" }),

    { k: "line", x: 820, y: 744, w: 1004, h: 1, fill: "rgba(165,181,200,0.20)" },
    text(820, 760, 1004, 44, [
      {
        r: [
          { t: "إعداد: ", cl: C.muted, sz: 19 },
          { t: "أكرم توفيق السريحي", cl: C.cyan, wt: 700, sz: 20 },
          { t: "  ·  ", cl: C.muted, sz: 19 },
          { t: "ظافر علي البكاري", cl: C.green, wt: 700, sz: 20 },
        ],
        sz: 19,
        latin: false,
        al: "right",
      },
    ], { align: "right", valign: "center" }),
    text(820, 808, 1004, 40, [
      {
        r: [
          { t: "إشراف: ", cl: C.muted, sz: 19 },
          { t: "د. مالك الجبري", cl: C.white, wt: 700, sz: 20 },
          { t: "   ·   قسم تكنولوجيا المعلومات — الجامعة الإماراتية الدولية", cl: C.muted, sz: 18 },
        ],
      },
    ], { align: "right", valign: "center" }),

    ...pill(1578, 878, 246, 44, "RANDOM FOREST", C.blue),
    ...pill(1316, 878, 246, 44, "ISOLATION FOREST", C.green),
    ...pill(1054, 878, 246, 44, "HYBRID FUSION", C.cyan),

    // hero legend
    card(96, 880, 640, 46, { fill: "rgba(11,31,56,0.70)", border: "rgba(22,217,242,0.22)", radius: 999 }),
    text(126, 880, 580, 46, [
      {
        r: [
          { t: "LIVE READOUT", cl: C.cyan, mono: true, sz: 13, wt: 700 },
          { t: "   ·   14 شريحة · 7 أسابيع · بناء نظري + خطة تقييم", cl: C.soft, sz: 16 },
        ],
      },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "هذا بحث أكاديمي عن إطار هجين لكشف التسلل والشذوذ في الشبكات. نقدّم HAF-IDS: دمج Random Forest مع Isolation Forest في درجة خطورة موحدة، مع خطة تقييم موسعة. العرض يبدأ بالغلاف ثم الفكرة والمشكلة والمفاهيم والدراسات والفجوة والأهداف والمعمارية والخوارزمية والتقييم والخلاصة.",
});

const overview: SlideSpec = slide({
  id: "overview",
  num: 2,
  tag: "ملخص البحث",
  transition: "fade",
  els: [
    ...scene("slide-02"),
    ...chrome(2, "ملخص البحث"),
    ...title("فكرة النظام: آليتان متكاملتان بدل آلية واحدة"),
    lead(
      "مراقبة حركة الشبكة وتحليل سجلات التدفق لاكتشاف الاتصالات المشبوهة، ثم تحويل إشارتين مستقلتين إلى درجة خطورة واحدة ترتّب التنبيهات.",
      96,
      244,
      1728,
      70,
      22,
      C.soft,
    ),

    // right: core idea
    card(1000, 336, 824, 268, { border: "rgba(22,217,242,0.32)", top: "linear-gradient(90deg,#16D9F2,rgba(22,217,242,0.05))", accentW: 3, fx: "up" }),
    text(1040, 366, 744, 208, [
      { t: "CORE IDEA", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.24 },
      { t: "لا نعتمد على أسلوب واحد للكشف: مصنف إشرافي يتعلم الهجمات المعروفة، وكاشف شذوذ يرصد الانحراف عن الطبيعي — ثم دمج.", sz: 26, wt: 700, cl: C.white, lh: 1.5, sb: 14 },
    ], { valign: "start", align: "right", fx: "fade" }),

    // right: fusion formula
    card(1000, 626, 824, 156, { border: "rgba(22,139,255,0.34)", fill: "linear-gradient(120deg, rgba(22,139,255,0.14), rgba(8,20,36,0.86))", fx: "up" }),
    text(1040, 626, 744, 156, [
      { t: "FUSION", sz: 13, cl: C.blue, mono: true, latin: true, ls: 0.24 },
      { t: "Risk = λ·p + (1−λ)·a", sz: 34, wt: 700, cl: C.white, mono: true, latin: true, sb: 8, al: "left" },
    ], { valign: "center", align: "right", fx: "fade" }),

    // right: scope
    card(1000, 806, 824, 172, { fill: "rgba(255,107,122,0.07)", border: "rgba(255,107,122,0.36)", fx: "up" }),
    text(1040, 806, 744, 172, [
      { t: "SCOPE · وضع هذا البحث", sz: 13, cl: C.danger, mono: true, latin: true, ls: 0.2 },
      { t: "تصميم مقترح + خوارزمية + خطة تقييم. التدريب والنتائج الفعلية مرحلة لاحقة.", sz: 20, cl: C.soft, sb: 10, lh: 1.55 },
    ], { valign: "center", align: "right", fx: "fade" }),

    // left: two mechanisms
    card(96, 336, 856, 178, { border: "rgba(22,139,255,0.40)", fx: "up" }),
    text(136, 336, 776, 178, [
      { t: "01 · RF · SUPERVISED", sz: 13, cl: C.blue, mono: true, latin: true, ls: 0.2 },
      { t: "مصنف إشرافي للهجمات المعروفة", sz: 28, wt: 800, cl: C.white, sb: 8 },
      { t: "يقدّر احتمال الهجوم  p_attack(x)", sz: 18, cl: C.muted, sb: 8, latin: false },
    ], { valign: "center", align: "right", fx: "fade" }),
    card(96, 538, 856, 178, { border: "rgba(54,230,160,0.40)", fx: "up" }),
    text(136, 538, 776, 178, [
      { t: "02 · IF · UNSUPERVISED", sz: 13, cl: C.green, mono: true, latin: true, ls: 0.2 },
      { t: "كاشف شذوذ للسلوك غير المعتاد", sz: 28, wt: 800, cl: C.white, sb: 8 },
      { t: "يقيس درجة الشذوذ ثم يطبّعها  a(x) ∈ [0,1]", sz: 18, cl: C.muted, sb: 8 },
    ], { valign: "center", align: "right", fx: "fade" }),

    card(96, 740, 856, 238, { fill: "rgba(11,31,56,0.55)", border: "rgba(165,181,200,0.18)", dash: true, fx: "fade" }),
    text(136, 762, 776, 40, [{ t: "MECHANISM COMPLEMENTARITY", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.2 }], { align: "right", valign: "center" }),
    ...[
      { y: 812, t: "التواقيع تعرف المعروف وتعجز عن الجديد", c: C.blue },
      { y: 872, t: "الشذوذ يلتقط الجديد ويولّد إنذارات كاذبة", c: C.green },
      { y: 932, t: "الدمج يوازن الحساسية والدقة", c: C.cyan },
    ].map((row) => text(136, row.y, 776, 40, [
      { r: [{ t: "▸ ", cl: row.c, wt: 700 }, { t: row.t, cl: C.soft, sz: 19 }] },
    ], { align: "right", valign: "center" })),
  ],
  notes:
    "الفكرة في سطر: لا نعتمد على آلية كشف واحدة. المصنف الإشرافي يعرف الهجمات المسجّلة، وكاشف الشذوذ يرصد الانحراف. يمرّران إلى دمج هجين ينتج Risk = λ·p + (1−λ)·a. النسخة الحالية تصميم مقترح وليست نتائج تجريبية.",
});

const contextSlide: SlideSpec = slide({
  id: "context",
  num: 3,
  tag: "المشكلة والسياق",
  tagColor: C.danger,
  transition: "fade",
  els: [
    ...scene("slide-03"),
    ...chrome(3, "المشكلة والسياق", C.danger),
    ...title("الشبكات تحت الضغط — ولماذا لا تكفي آلية واحدة", { accent: C.danger }),

    card(96, 252, 1728, 148, { border: "rgba(22,217,242,0.28)", top: "linear-gradient(90deg,#16D9F2,rgba(22,217,242,0.04))", accentW: 3, fx: "fade" }),
    text(136, 252, 1648, 148, [
      { t: "CONTEXT", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.24 },
      { t: "الاعتماد المتزايد على الشبكات الرقمية جعل أمنها قضية أساسية. تتعرض الشبكات لمسح غير مصرح، تخمين كلمات مرور، حجب خدمة، استغلال ثغرات، واتصالات من برمجيات خبيثة — وقد لا يظهر ذلك كتغيّر واضح في المعدلات أو السلوك.", sz: 23, cl: C.soft, lh: 1.6, sb: 10 },
    ], { valign: "center", align: "right", fx: "up" }),

    text(96, 424, 1000, 52, [
      { t: "خمس صعوبات متكررة تُضعف الكشف أحادي الأسلوب", sz: 30, wt: 900, cl: C.white },
    ], { align: "right", valign: "center" }),

    ...[
      { x: 1336, w: 488, n: "01", h: "التوقيعات", t: "القواعد المعروفة لا تكشف السلوك الجديد", c: C.blue },
      { x: 828, w: 488, n: "02", h: "التوازن", t: "عدم توازن التدريب ينحّز المصنف نحو الشائعة", c: C.cyan },
      { x: 320, w: 488, n: "03", h: "الإنذارات", t: "الشذوذ وحده يولّد إنذارات كاذبة كثيرة", c: C.danger },
    ].flatMap((b, i) => [
      card(b.x, 498, b.w, 186, { border: "rgba(255,107,122,0.30)", fx: "up", grp: 1 },),
      text(b.x + 28, 498, b.w - 56, 186, [
        { t: b.n, sz: 15, wt: 700, cl: C.danger, mono: true, latin: true, ls: 0.16 },
        { t: b.h, sz: 26, wt: 800, cl: C.white, sb: 4 },
        { t: b.t, sz: 18, cl: C.muted, sb: 8, lh: 1.5 },
      ], { align: "right", valign: "center", fx: "fade", grp: 1 }),
    ]),

    ...[
      { x: 96, w: 848, n: "04", h: "تغيّر الزمن", t: "تراجع الأداء عند تغيّر حركة الشبكة أو مصدر البيانات", c: C.green },
      { x: 976, w: 848, n: "05", h: "التفسير", t: "سبب التنبيه غير واضح إن لم تُفسَّر الخصائص المساهمة", c: C.cyan },
    ].flatMap((b): El[] => [
      card(b.x, 708, b.w, 168, { border: "rgba(255,107,122,0.24)", fill: "rgba(11,31,56,0.60)", fx: "up" }),
      text(b.x + 30, 708, b.w - 60, 168, [
        { r: [{ t: `${b.n}  `, cl: C.danger, mono: true, wt: 700, sz: 15 }, { t: b.h, cl: C.white, wt: 800, sz: 24 }] },
        { t: b.t, sz: 18, cl: C.muted, sb: 10, lh: 1.5 },
      ], { align: "right", valign: "center", fx: "fade" }),
    ]),

    card(96, 900, 1728, 78, { fill: "rgba(22,217,242,0.07)", border: "rgba(22,217,242,0.26)", fx: "fade" }),
    text(136, 900, 1648, 78, [
      { r: [{ t: "الخلاصة  ", cl: C.cyan, wt: 800, sz: 18 }, { t: "آلية واحدة لا تكفي — ومن هنا يبدأ التصميم الهجين.", cl: C.white, sz: 21 }] },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "الاعتماد المتزايد على الشبكات جعل أمنها أساسياً. المشكلات الخمس: التواقيع لا ترصد الجديد، عدم التوازن ينحّز المصنف، الشذوذ يولّد إنذارات كاذبة، الأداء يتراجع مع الزمن، والتنبيه يحتاج تفسيراً. هذه الصعوبات تدفع نحو التصميم الهجين.",
});

const concepts: SlideSpec = slide({
  id: "concepts",
  num: 4,
  tag: "المفاهيم الأساسية",
  transition: "fade",
  els: [
    ...scene("slide-04"),
    ...chrome(4, "المفاهيم الأساسية"),
    ...title("أربعة مفاهيم يحملها البحث"),

    // IDS — hero card
    card(96, 250, 848, 336, {
      border: "rgba(22,217,242,0.32)",
      top: "linear-gradient(90deg,#16D9F2,rgba(22,217,242,0.04))",
      accentW: 3,
      fx: "up",
    }),
    text(136, 264, 768, 308, [
      { t: "01 · INTRUSION DETECTION SYSTEMS", sz: 13, cl: C.cyan, mono: true, latin: true, ls: 0.2 },
      { t: "أنظمة كشف التسلل IDS", sz: 34, wt: 900, cl: C.white, sb: 10 },
      { t: "مراقبة حركة الشبكة (NIDS) وتحليل خصائص كل تدفق: المدة، عدد الحزم، البايتات، المعدلات، البروتوكول، الاتجاه، والتوقيت — ثم الحكم على التدفق.", sz: 21, cl: C.muted, sb: 12, lh: 1.65 },
    ], { align: "right", valign: "start", fx: "fade" }),

    // signature / anomaly pair
    card(976, 250, 848, 158, { border: "rgba(22,139,255,0.34)", fx: "up" }),
    text(1012, 250, 776, 158, [
      { r: [{ t: "02  ", cl: C.blue, mono: true, wt: 700, sz: 15 }, { t: "الكشف بالتواقيع", cl: C.white, wt: 800, sz: 24 }] },
      { t: "مطابقة أنماط معروفة — دقيق لكنه يُفوّت السلوك الجديد.", sz: 17, cl: C.muted, sb: 8 },
    ], { align: "right", valign: "center", fx: "fade" }),
    card(976, 428, 848, 158, { border: "rgba(54,230,160,0.34)", fx: "up" }),
    text(1012, 428, 776, 158, [
      { r: [{ t: "03  ", cl: C.green, mono: true, wt: 700, sz: 15 }, { t: "الكشف بالشذوذ", cl: C.white, wt: 800, sz: 24 }] },
      { t: "الانحراف عن الطبيعي — يلتقط الجديد لكنه قد يولّد إنذارات كاذبة.", sz: 17, cl: C.muted, sb: 8 },
    ], { align: "right", valign: "center", fx: "fade" }),

    // ML
    card(96, 614, 848, 286, { border: "rgba(22,139,255,0.26)", fx: "up" }),
    text(136, 630, 768, 254, [
      { t: "04 · MACHINE LEARNING", sz: 13, cl: C.blue, mono: true, latin: true, ls: 0.2 },
      { t: "التعلم الآلي", sz: 30, wt: 900, cl: C.white, sb: 8 },
      { t: "مصنفات إشرافية مثل Random Forest، وكاشفات شذوذ مثل Isolation Forest — بنية هجينة قابلة للتنفيذ والتقييم على بيانات معيارية.", sz: 20, cl: C.muted, sb: 10, lh: 1.6 },
    ], { align: "right", valign: "top", fx: "fade" }),

    // datasets
    card(976, 614, 848, 286, { border: "rgba(54,230,160,0.26)", fx: "up" }),
    text(1012, 630, 776, 254, [
      { t: "05 · DATA SOURCES", sz: 13, cl: C.green, mono: true, latin: true, ls: 0.2 },
      { t: "حركة الشبكة المعيارية", sz: 30, wt: 900, cl: C.white, sb: 8 },
      { t: "مجموعات موثقة تُستخدم لاحقاً في التقييم:", sz: 20, cl: C.muted, sb: 10, lh: 1.6 },
    ], { align: "right", valign: "top", fx: "fade" }),
    ...pill(1676, 802, 112, 40, "UNSW-NB15", C.green, { sz: 11 }),
    ...pill(1548, 802, 112, 40, "CICIDS2017", C.cyan, { sz: 11 }),
    ...pill(1420, 802, 112, 40, "IoT SETS", C.blue, { sz: 11 }),

    card(96, 920, 1728, 58, { fill: "rgba(22,217,242,0.06)", border: "rgba(22,217,242,0.22)", fx: "fade" }),
    text(136, 920, 1648, 58, [
      { r: [{ t: "الجامع  ", cl: C.cyan, wt: 800, sz: 17 }, { t: "لكل آلية نقطة عمى — والبحث يجمع الاثنتين في نظام هجين واحد.", cl: C.white, sz: 20 }] },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "المفاهيم الأربعة: أنظمة كشف التسلل، الفرق بين التواقيع والشذوذ، التعلم الآلي، ومجموعات البيانات. كل آلية لها نقطة عمى، ولهذا يجمع النظام بينها.",
});

export const partA: SlideSpec[] = [cover, overview, contextSlide, concepts];