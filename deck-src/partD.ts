import type { SlideSpec } from "./types";
import { C, scene, backdrop, card, chrome, kicker, lead, pill, rule, slide, text, title } from "./helpers";

const conclusion: SlideSpec = slide({
  id: "conclusion",
  num: 13,
  tag: "القيود والتطوير والخلاصة",
  transition: "fade",
  els: [
    ...scene("slide-13"),
    ...chrome(13, "القيود والتطوير والخلاصة"),
    ...title("أين يقف البحث — وإلى أين يمكن أن يذهب"),

    // limits
    kicker("01 · LIMITS", 96, 226, 1728, { color: C.danger, align: "right" }),
    card(96, 262, 1728, 168, { fill: "rgba(255,107,122,0.06)", border: "rgba(255,107,122,0.32)", accent: C.danger, accentW: 4, fx: "up" }),
    text(140, 262, 1640, 168, [
      { t: "عمل نظري بحت: لا تدريب ولا محاكاة بعد.", sz: 24, wt: 800, cl: C.white },
      { t: "الجودة تعتمد على البيانات المتاحة. النظام لا يضمن اكتشاف كل الهجمات، ولا يحل محل الاستجابة البشرية.", sz: 19, cl: C.soft, sb: 10, lh: 1.6 },
    ], { align: "right", valign: "center", fx: "fade" }),

    // future
    kicker("02 · FUTURE WORK", 96, 452, 1728, { color: C.green, align: "right" }),
    card(96, 488, 848, 196, { fill: "rgba(11,31,56,0.62)", border: "rgba(54,230,160,0.30)", fx: "up" }),
    text(132, 488, 776, 196, [
      { t: "المسارات التقنية", sz: 22, wt: 800, cl: C.white },
      { t: "تنفيذ على بيانات معيارية، ضبط λ و τ، تفسير النتائج بـ SHAP/LIME، واختبار المتانة ضد التضليل.", sz: 18, cl: C.soft, sb: 10, lh: 1.6 },
    ], { align: "right", valign: "center", fx: "fade" }),
    card(976, 488, 848, 196, { fill: "rgba(11,31,56,0.62)", border: "rgba(54,230,160,0.30)", fx: "up" }),
    text(1012, 488, 776, 196, [
      { t: "الخصوصية والذكاء التوليدي", sz: 22, wt: 800, cl: C.white },
      { t: "التعلم الاتحادي عند مشاركة السجلات، ووكلاء توليديون في تحليل التنبيهات وتلخيصها.", sz: 18, cl: C.soft, sb: 10, lh: 1.6 },
    ], { align: "right", valign: "center", fx: "fade" }),

    // conclusion
    kicker("03 · CONCLUSION", 96, 706, 1728, { color: C.cyan, align: "right" }),
    card(96, 742, 1300, 118, {
      fill: "linear-gradient(100deg, rgba(22,217,242,0.12), rgba(8,20,36,0.88))",
      border: "rgba(22,217,242,0.34)",
      accent: C.cyan,
      fx: "fade",
    }),
    text(136, 742, 1220, 118, [
      { t: "المخرج الحالي = تصميم نظري متكامل. إثبات الفاعلية يحتاج تنفيذاً — ولا يجوز نسبة أي دقة قبل التجارب.", sz: 20, cl: C.white, lh: 1.55 },
    ], { align: "right", valign: "center" }),

    card(1420, 742, 404, 118, { fill: "rgba(8,20,36,0.95)", border: "rgba(22,217,242,0.55)", bw: 2, fx: "fade" }),
    text(1420, 742, 404, 118, [
      { t: "PROJECT DURATION", sz: 12, cl: C.cyan, mono: true, latin: true, ls: 0.2, al: "center" },
      { t: "7 WEEKS", sz: 34, wt: 700, cl: C.white, display: true, latin: true, sb: 4, al: "center" },
    ], { align: "center", valign: "center" }),

    card(96, 884, 1728, 92, { fill: "rgba(11,31,56,0.55)", border: "rgba(165,181,200,0.20)", fx: "fade" }),
    text(136, 884, 1648, 92, [
      {
        r: [
          { t: "الخطوة التالية  ", cl: C.green, wt: 800, sz: 17 },
          { t: "تنفيذ النظام على UNSW-NB15 و CICIDS2017، ثم نشر النتائج مع معايرة λ و τ وحدود الثقة.", cl: C.white, sz: 19 },
        ],
      },
    ], { align: "right", valign: "center" }),
  ],
  notes:
    "عمل نظري بحت. النظام لا يضمن اكتشاف كل الهجمات. المسارات: تنفيذ على بيانات معيارية، ضبط λ وτ، SHAP/LIME، المتانة، الخصوصية، والذكاء التوليدي. الخلاصة: تصميم متكامل، وإثبات الفاعلية يحتاج تجارب فعلية.",
});

const thanks: SlideSpec = slide({
  id: "thanks",
  num: 14,
  tag: "المراجع",
  transition: "fade",
  els: [
    // closing plate: same AI core family, connections converging inward
    { k: "img", src: "/cinematic/closing-cinematic-backdrop.jpg", x: 0, y: 0, w: 1920, h: 1080, fit: "cover" },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      fill:
        "linear-gradient(270deg, rgba(4,10,20,0.90) 0%, rgba(4,10,20,0.62) 34%, rgba(4,10,20,0.26) 62%, rgba(4,10,20,0.10) 100%)",
    },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      fill:
        "linear-gradient(180deg, rgba(4,10,20,0.30) 0%, rgba(4,10,20,0.06) 34%, rgba(4,10,20,0.22) 78%, rgba(4,10,20,0.86) 100%)",
    },
    ...backdrop("thanks", "both"),
    { k: "line", x: 96, y: 64, w: 96, h: 3, fill: C.cyan },
    text(96, 82, 1100, 34, [{ t: "REFERENCES · المراجع العلمية", sz: 14, cl: C.muted, mono: true, ls: 0.2, latin: true }], {
      align: "left",
      valign: "center",
    }),

    card(96, 132, 1010, 762, { fill: "rgba(8,20,36,0.78)", border: "rgba(165,181,200,0.20)", fx: "fade" }),
    text(132, 158, 938, 712, [
      { t: "SCIENTIFIC REFERENCES", sz: 13, wt: 700, cl: C.cyan, mono: true, ls: 0.2, latin: true },
      { t: "[1] Hore et al. (2024). Sequential deep learning for robust NIDS. Computers & Security, 144.", sz: 16, cl: C.soft, latin: true, sb: 20, lh: 1.5 },
      { t: "[2] Chinnasamy et al. (2025). Deep learning methods for NIDS: a systematic review. ICT Express, 11(1).", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
      { t: "[3] Berhili et al. (2024). IDS in IoT based on machine learning. Procedia Comp. Sci., 251.", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
      { t: "[4] Pinto et al. (2025). A review on intrusion detection datasets. Computer Networks, 262.", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
      { t: "[5] Espindola et al. (2026). Adversarial ML in NIDS. Computer Science Review, 62.", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
      { t: "[6] Bunko et al. (2026). Federated learning for privacy-preserving IDS. AI Review.", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
      { t: "[7] Ahmed et al. (2026). Generative & agentic AI for NIDS. IJIS.", sz: 16, cl: C.soft, latin: true, sb: 12, lh: 1.5 },
    ], { valign: "start", align: "left" }),

    // closing block
    text(1146, 176, 678, 120, [
      { t: "شكراً لحسن استماعكم", sz: 50, wt: 900, cl: C.white, lh: 1.25 },
    ], { align: "right", valign: "start", fx: "up" }),
    rule(1146, 316, 678, "rgba(165,181,200,0.26)"),
    text(1146, 340, 678, 150, [
      { t: "أكرم توفيق السريحي", sz: 21, wt: 700, cl: C.white, lh: 1.7 },
      { t: "ظافر علي البكاري", sz: 21, wt: 700, cl: C.white, lh: 1.7 },
      { t: "إشراف: د. مالك الجبري", sz: 18, cl: C.muted, sb: 8 },
    ], { align: "right", valign: "start", fx: "fade" }),
    text(1146, 500, 678, 74, [
      { t: "قسم تكنولوجيا المعلومات", sz: 18, cl: C.soft },
      { t: "الجامعة الإماراتية الدولية", sz: 18, cl: C.soft, sb: 4 },
    ], { align: "right", valign: "start" }),

    text(1146, 600, 678, 100, [
      { t: "HAF — IDS", sz: 62, wt: 700, cl: C.cyan, display: true, latin: true, ls: 0.06, glow: "cyan" },
    ], { align: "right", valign: "center", fx: "zoom" }),
    text(1146, 706, 678, 60, [
      { t: "HYBRID ANOMALY & FLOW-BASED IDS · 2026—2027", sz: 13, cl: C.muted, mono: true, latin: true, ls: 0.14 },
    ], { align: "right", valign: "center" }),

    ...pill(1584, 790, 240, 44, "QUESTIONS", C.cyan, { sz: 13 }),
    ...pill(1320, 790, 240, 44, "DISCUSSION", C.green, { sz: 13 }),
  ],
  notes:
    "هذه مراجعنا العلمية السبعة كما وردت في البحث، ونشكر اللجنة على حسن الاستماع. ما قدمناه تصميم نظري متكامل بخوارزميته ومعادلاته وخطة تقييمه، وخطوتنا القادمة هي التنفيذ والتجربة على بيانات معيارية.",
});

export const partD: SlideSpec[] = [conclusion, thanks];