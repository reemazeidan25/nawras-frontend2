"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  HeartHandshake,
  Smile,
  Moon,
  Droplets,
  Footprints,
  Sparkles,
  X,
} from "lucide-react";

/* ======================= أنواع البيانات ======================= */

type DevGoalId =
  | "selfEsteem"
  | "confidence"
  | "procrastination"
  | "persuasion"
  | "personality"
  | "positiveThinking"
  | "relations"
  | "charisma"
  | "communication"
  | "flexibility"
  | "time"
  | "courage"
  | "responsibility"
  | "emotionalIntelligence"
  | "willpower";

type DevGoal = {
  id: DevGoalId;
  title: string;
  emoji: string;
  colorClass: string;
  description: string;
  tips: string[];
};

type FoodQuality = "low" | "medium" | "high";

/* ======================= بيانات الأهداف التطويرية ======================= */

const DEV_GOALS: DevGoal[] = [
  {
    id: "selfEsteem",
    title: "تقدير الذات",
    emoji: "💖",
    colorClass: "border-pink-400",
    description:
      "أن ترى قيمتك الحقيقية بعيدًا عن مقارنة نفسك بالآخرين، وأن تقدّر تعبك ومحاولاتك.",
    tips: [
      "اكتب كل يوم ٣ أشياء حلوة فيك أو إنجازات صغيرة.",
      "خفّف من جلد الذات… وبدّل النقد القاسي بكلام لطيف.",
      "تذكّر: قيمتك ليست مرتبطة فقط بعلاماتك.",
    ],
  },
  {
    id: "confidence",
    title: "الثقة بالنفس",
    emoji: "💪",
    colorClass: "border-emerald-400",
    description:
      "الثقة تُبنى خطوة خطوة… كل تجربة، كل محاولة، كل مرة تقف فيها من جديد.",
    tips: [
      "ابدأ بخطوات صغيرة واحتفل بأي تقدّم.",
      "حافظ على لغة جسد قوية: ظهر مستقيم، رأس مرفوع.",
      "استبدل جملة: “ما بقدر” بـ “لسّا بتعلّم، لكن رح أوصل”.",
    ],
  },
  {
    id: "procrastination",
    title: "التسويف",
    emoji: "⏳",
    colorClass: "border-orange-400",
    description:
      "التسويف ليس كسلًا، غالبًا يكون خوفًا من الفشل أو شعورًا بثقل المهمة.",
    tips: [
      "قسّم المهمة لقطع صغيرة (٥–١٠ دقائق).",
      "استخدم مؤقّت بسيط: ادرس ٢٠ دقيقة، استراحة ٥ دقائق.",
      "ابدأ دائمًا بأبسط خطوة: فتح الدفتر مثلًا.",
    ],
  },
  {
    id: "persuasion",
    title: "الإقناع",
    emoji: "🗣️",
    colorClass: "border-sky-400",
    description:
      "فن الإقناع يبدأ بالاستماع الجيد وفهم الطرف الآخر قبل أن تشرح رأيك.",
    tips: [
      "اسأل أسئلة أكثر… وتكلّم أقل.",
      "حاول تربط كلامك بأمثلة من واقع الشخص الذي أمامك.",
      "تقبّل أن ليس كل الناس لازم يقتنعوا فورًا.",
    ],
  },
  {
    id: "personality",
    title: "قوة الشخصية",
    emoji: "🛡️",
    colorClass: "border-indigo-400",
    description:
      "قوة الشخصية ليست صراخًا أو عنادًا، بل وضوح حدودك واحترامك لنفسك.",
    tips: [
      "تعلّم تقول: “لا” بدون شعور كبير بالذنب في المواقف المناسبة.",
      "درّب نفسك تقول رأيك بلطف ولكن بثبات.",
      "اختر دائرة ناس تقدّرك، لا تقلّل منك.",
    ],
  },
  {
    id: "positiveThinking",
    title: "التفكير الإيجابي",
    emoji: "🌤️",
    colorClass: "border-yellow-400",
    description:
      "التفكير الإيجابي ليس تجاهلًا للمشاكل، بل رؤية الحلول والفرص داخلها.",
    tips: [
      "اكتب أسوأ ما يمكن أن يحدث… ثم اكتب كيف تتعامل لو فعلاً صار.",
      "دوّن كل موقف جميل صار خلال اليوم ولو كان بسيطًا.",
      "حاول تقلّل من الكلام السلبي عن نفسك أمام الآخرين.",
    ],
  },
  {
    id: "relations",
    title: "تطوير العلاقات",
    emoji: "🤝",
    colorClass: "border-teal-400",
    description:
      "العلاقات الصحية تعطيك أمانًا ودعمًا، وتخفف ضغط الدراسة والحياة.",
    tips: [
      "استمر بالتواصل مع من تحب حتى لو برسالة قصيرة.",
      "اسأل عن أحوال الناس من قلب، لا مجرّد مجاملة.",
      "تعلّم تبتعد عن العلاقات المرهِقة والمؤذية.",
    ],
  },
  {
    id: "charisma",
    title: "الكاريزما",
    emoji: "✨",
    colorClass: "border-fuchsia-400",
    description:
      "الكاريزما = حضور + لطف + أصالة. أن تكون نفسك بدون تكلّف.",
    tips: [
      "ابتسامة صادقة تفتح قلوبًا كثيرة.",
      "انظر في عيون الشخص الذي يحكي معك واستمع فعلًا.",
      "لا تحاول تقلّد شخصية أحد… الناس تحب حقيقتك.",
    ],
  },
  {
    id: "communication",
    title: "التواصل",
    emoji: "💬",
    colorClass: "border-cyan-400",
    description:
      "التواصل الجيد يشمل الصراحة مع احترام مشاعر الطرف الآخر.",
    tips: [
      "عبّر عن شعورك باستخدام: “أنا أشعر…” بدل “أنت دائمًا…”.",
      "استمع للطرف الآخر حتى النهاية قبل أن ترد.",
      "اختر الوقت المناسب للكلام الحساس.",
    ],
  },
  {
    id: "flexibility",
    title: "المرونة",
    emoji: "🤸‍♀️",
    colorClass: "border-lime-400",
    description:
      "المرونة تعني قدرتك تتأقلم مع التغييرات بدون أن تنهار من الداخل.",
    tips: [
      "تقبّل فكرة أن الخطط أحيانًا تتغيّر فجأة.",
      "اسأل نفسك: ما الخيار البديل لو هذا لم ينجح؟",
      "ذكّر نفسك بمواقف سابقة تكيفت فيها ونجحت.",
    ],
  },
  {
    id: "time",
    title: "تنظيم الوقت",
    emoji: "📅",
    colorClass: "border-amber-400",
    description:
      "تنظيم الوقت يساعدك تشعر أن اليوم تحت سيطرتك، وليس العكس.",
    tips: [
      "ابدأ يومك بقائمة ٣ أولويات فقط.",
      "استخدم جدول نورس الدراسي واربطه بهذه الصفحة.",
      "احجز وقت راحة حقيقي، لا تأنيب ضمير طول اليوم.",
    ],
  },
  {
    id: "courage",
    title: "الشجاعة",
    emoji: "🦁",
    colorClass: "border-red-400",
    description:
      "الشجاعة ليست غياب الخوف، بل التقدّم رغم وجوده.",
    tips: [
      "افعل اليوم خطوة صغيرة في شيء تخاف منه.",
      "اكتب أكثر فكرة مخيفة… ثم اكتب ما الحقيقة فعلًا.",
      "ذكّر نفسك بمواقف كنت فيها شجاعًا سابقًا.",
    ],
  },
  {
    id: "responsibility",
    title: "المسؤولية",
    emoji: "🧭",
    colorClass: "border-slate-400",
    description:
      "المسؤولية تعني أن تمسك دفّة حياتك بيدك، وتتعلم من أخطائك.",
    tips: [
      "اعترف بالخطأ بدون جلد قاسٍ للنفس.",
      "حاول يكون لك مهام ثابتة في البيت أو الدراسة.",
      "اسأل نفسك كل ليلة: ما الشيء الذي أقدر أعمله أفضل غدًا؟",
    ],
  },
  {
    id: "emotionalIntelligence",
    title: "الذكاء العاطفي",
    emoji: "🧠💗",
    colorClass: "border-purple-400",
    description:
      "فهمك لمشاعرك ومشاعر من حولك يعطيك هدوءًا وقدرة على التعامل مع الناس.",
    tips: [
      "سمِّ مشاعرك: حزن، خوف، توتر… ولا تتركها غامضة.",
      "اسأل نفسك: ماذا يحتاج هذا الشعور الآن؟ راحة، بكاء، حضن…",
      "فرّق بين الفعل والشخص: “تصرفه أزعجني” وليس “هو إنسان سيئ”.",
    ],
  },
  {
    id: "willpower",
    title: "الإرادة",
    emoji: "🔥",
    colorClass: "border-rose-400",
    description:
      "الإرادة ليست قوة سحرية، بل عادات صغيرة متكرّرة تبني قوتك مع الوقت.",
    tips: [
      "اربط عادتك الجديدة بعادة قديمة (بعد الفطور أدرس ١٥ دقيقة).",
      "كافئ نفسك بعد الالتزام ولو بشيء بسيط يعجبك.",
      "ذكّر نفسك دائمًا: لماذا بدأت من الأصل؟",
    ],
  },
];

/* ======================= دوال مساعدة ======================= */

function detectMood(text: string): "happy" | "sad" | "study" | "neutral" {
  const t = text.trim();
  if (!t) return "neutral";

  const happyWords = [
    "زبطت",
    "نجحت",
    "تمام",
    "مبسوط",
    "فرحان",
    "الحمدلله",
    "تحسنت",
    "كويس",
    "إنجاز",
  ];
  const sadWords = [
    "تعبان",
    "محبط",
    "حزين",
    "اكتئاب",
    "مضغوط",
    "ضغوط",
    "ببكي",
    "بكيت",
    "فشلت",
    "خايف",
  ];
  const studyWords = [
    "دراسة",
    "توجيهي",
    "امتحان",
    "امتحانات",
    "علامات",
    "علامتي",
    "معدل",
    "جامعة",
    "مذاكرة",
    "واجب",
  ];

  if (happyWords.some((w) => t.includes(w))) return "happy";
  if (sadWords.some((w) => t.includes(w))) return "sad";
  if (studyWords.some((w) => t.includes(w))) return "study";
  return "neutral";
}

/* ======================= الكومبوننت الرئيسي ======================= */

export default function SelfGrowthPage() {
  // فضفضة
  const [ventText, setVentText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [showVent, setShowVent] = useState(false);

  // عادات صحية
  const [sleepHours, setSleepHours] = useState(7);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [movementMinutes, setMovementMinutes] = useState(0);
  const [foodQuality, setFoodQuality] = useState<FoodQuality>("medium");

  // أهداف تطويرية
  const [selectedGoalId, setSelectedGoalId] = useState<DevGoalId | null>(null);

  // وجوه تعبيرية
  const sleepEmoji = useMemo(() => {
    if (sleepHours <= 4) return "😵‍💫";
    if (sleepHours <= 6) return "😕";
    if (sleepHours <= 8) return "🙂";
    if (sleepHours <= 10) return "😴";
    return "🥱";
  }, [sleepHours]);

  const waterEmoji = useMemo(() => {
    if (waterGlasses <= 2) return "🥵";
    if (waterGlasses <= 4) return "😶‍🌫️💧";
    if (waterGlasses <= 7) return "🙂💧";
    return "🤩💧";
  }, [waterGlasses]);

  const moveEmoji = useMemo(() => {
    if (movementMinutes <= 5) return "🪫";
    if (movementMinutes <= 20) return "🙂";
    if (movementMinutes <= 40) return "💪";
    return "⚡";
  }, [movementMinutes]);

  // تحميل من localStorage
  useEffect(() => {
    try {
      const V = localStorage.getItem("nawras_self_vent");
      const R = localStorage.getItem("nawras_self_reply");
      const S = localStorage.getItem("nawras_self_sleep");
      const W = localStorage.getItem("nawras_self_water");
      const M = localStorage.getItem("nawras_self_move");
      const G = localStorage.getItem("nawras_self_goal");
      const F = localStorage.getItem("nawras_self_food");

      if (V) setVentText(V);
      if (R) setReplyText(R);
      if (S) setSleepHours(Number(S) || 7);
      if (W) setWaterGlasses(Number(W) || 0);
      if (M) setMovementMinutes(Number(M) || 0);
      if (F === "low" || F === "medium" || F === "high") {
        setFoodQuality(F);
      }
      if (G && DEV_GOALS.some((d) => d.id === G)) {
        setSelectedGoalId(G as DevGoalId);
      }
    } catch {
      // تجاهل
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("nawras_self_vent", ventText);
  }, [ventText]);

  useEffect(() => {
    localStorage.setItem("nawras_self_reply", replyText);
  }, [replyText]);

  useEffect(() => {
    localStorage.setItem("nawras_self_sleep", String(sleepHours));
  }, [sleepHours]);

  useEffect(() => {
    localStorage.setItem("nawras_self_water", String(waterGlasses));
  }, [waterGlasses]);

  useEffect(() => {
    localStorage.setItem("nawras_self_move", String(movementMinutes));
  }, [movementMinutes]);

  useEffect(() => {
    localStorage.setItem("nawras_self_food", foodQuality);
  }, [foodQuality]);

  useEffect(() => {
    if (!selectedGoalId) return;
    localStorage.setItem("nawras_self_goal", selectedGoalId);
  }, [selectedGoalId]);

  const selectedGoal = selectedGoalId
    ? DEV_GOALS.find((g) => g.id === selectedGoalId) ?? null
    : null;

  /* -------- رد نورس -------- */

  const handleVent = () => {
    const mood = detectMood(ventText);
    if (!ventText.trim()) {
      setReplyText("اكتب لنَوْرَس أي شيء في قلبك… حتى لو كلمتين بس 🤍");
      return;
    }

    if (mood === "happy") {
      setReplyText(
        "يا سلام! 😍 نورس طاير فرح فيك! إنجازاتك اليوم تفرّح القلب. خذ لحظة تفخر بنفسك، أنت تستحق كل هذا الشعور الحلو ✨"
      );
    } else if (mood === "sad") {
      setReplyText(
        "ولا يهمّك يا بطل… 😔🤍 نورس ماسك إيدك. الذي تمرّ فيه ثقيل فعلًا، لكن وجودك هنا ومحاولتك تحكي عن وجعك دليل قوّة كبيرة. تنفّس بعمق، وخلّينا نمشي خطوة صغيرة سوا."
      );
    } else if (mood === "study") {
      setReplyText(
        "نورس فاهم ضغط الدراسة والتوجيهي عليك 🧠📚… تذكّر: المعدّل مهم، لكن صحّتك وهدوءك أهم. قسّم المادة، واعمل هدف صغير لليوم، ونورس يصفّق لك مع كل صفحة تخلّصها 👏✨"
      );
    } else {
      setReplyText(
        "أنا معك يا صديقي، مهما كان شعورك اليوم. 💗 مشاعرك مسموعة ومسموح فيها. خذ نفس عميق، اشرب شوية ماء، واختر خطوة بسيطة نعملها بعد هذا الكلام."
      );
    }
  };

  /* -------- تقييم صحي مفصّل -------- */

  const healthEvaluation = useMemo(() => {
    // النوم
    let sleepLabel = "";
    let sleepBadge: "bad" | "ok" | "good" = "ok";
    if (sleepHours < 6) {
      sleepLabel = "نومك قليل؛ حاول تزيد ساعات النوم الليلة.";
      sleepBadge = "bad";
    } else if (sleepHours <= 9) {
      sleepLabel = "نومك ممتاز وقريب من المثالي 👌";
      sleepBadge = "good";
    } else {
      sleepLabel = "نومك طويل قليلًا؛ جرّب تقلّل ساعة حتى لا تشعر بخمول.";
      sleepBadge = "ok";
    }

    // الماء
    let waterLabel = "";
    let waterBadge: "bad" | "ok" | "good" = "ok";
    if (waterGlasses < 4) {
      waterLabel = "شرب الماء عندك قليل؛ زدْه تدريجيًا ليوصل ٦–٨ أكواب.";
      waterBadge = "bad";
    } else if (waterGlasses <= 8) {
      waterLabel = "شرب الماء عندك ممتاز، استمر 🥰💧";
      waterBadge = "good";
    } else {
      waterLabel =
        "تشرب ماء بكميات كبيرة؛ ممتاز، لكن راقب نفسك حتى لا يزعجك كثرة الذهاب للحمام.";
      waterBadge = "ok";
    }

    // الحركة
    let moveLabel = "";
    let moveBadge: "bad" | "ok" | "good" = "ok";
    if (movementMinutes < 10) {
      moveLabel = "حركتك اليوم قليلة؛ حتى ١٠–٢٠ دقيقة مشي خفيف تصنع فرقًا.";
      moveBadge = "bad";
    } else if (movementMinutes <= 35) {
      moveLabel = "حركتك اليوم حلوة ومتوازنة 💪";
      moveBadge = "good";
    } else {
      moveLabel =
        "نشاطك اليوم عالٍ؛ رائع، لكن تأكد من الراحة وعدم إرهاق المفاصل.";
      moveBadge = "ok";
    }

    // الأكل
    let foodLabel = "";
    let foodBadge: "bad" | "ok" | "good" = "ok";
    if (foodQuality === "low") {
      foodLabel =
        "أكلك اليوم خفيف أو غير منظّم؛ حاول تضيف بروتين، خضار، ووجبة حقيقية واحدة على الأقل.";
      foodBadge = "bad";
    } else if (foodQuality === "medium") {
      foodLabel =
        "أكلك اليوم متوسّط؛ في مساحة للتحسين بإضافة سناكات صحّية أكثر.";
      foodBadge = "ok";
    } else {
      foodLabel =
        "أكلك اليوم صحّي وممتاز 👏✨ دماغك شاكر لك على هذا الوقود النظيف.";
      foodBadge = "good";
    }

    return {
      sleep: { label: sleepLabel, badge: sleepBadge },
      water: { label: waterLabel, badge: waterBadge },
      move: { label: moveLabel, badge: moveBadge },
      food: { label: foodLabel, badge: foodBadge },
    };
  }, [sleepHours, waterGlasses, movementMinutes, foodQuality]);

  /* ======================= JSX ======================= */

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-b from-[#0EA5E9] via-[#ECFEFF] to-[#FFE4FB] text-sky-950 text-[15px] md:text-[16px]"
    >
      {/* الهيدر */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-sky-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <motion.div
            className="flex items-center gap-3 font-extrabold text-sky-900 text-2xl md:text-3xl"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative">
              <Image
                src="/landing-hero.png"
                alt="شعار نَوْرَس"
                width={56}
                height={56}
                className="rounded-full shadow-md"
              />
              <span className="absolute -top-3 -left-2 text-2xl">🎓</span>
            </div>
            <span>نَوْرَس</span>
          </motion.div>

          <div className="ms-auto flex flex-wrap items-center gap-2 text-sm md:text-base">
            <Link
              href="/questions"
              className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 px-3 py-1.5 rounded-full hover:bg-sky-200"
            >
              <span>📝</span>
              <span>صفحة الأسئلة</span>
            </Link>
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 px-3 py-1.5 rounded-full hover:bg-sky-200"
            >
              <span>🗓️</span>
              <span>الجدول الدراسي</span>
            </Link>
          </div>
        </div>
      </header>

      {/* الهيرو مع صورة السلم */}
      <section className="border-b border-sky-200 bg-gradient-to-r from-[#0EA5E9] via-[#22C1C3] to-[#4ADE80]">
        <div className="max-w-6xl mx-auto px-4 py-9 md:py-11 flex flex-col md:flex-row items-center gap-8">
          {/* صورة السلم */}
          <motion.div
            className="flex-1 flex justify-start"
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="relative w-full max-w-md h-60 md:h-72 rounded-3xl overflow-hidden shadow-[0_15px_40px_rgba(15,23,42,0.45)] bg-slate-800">
              <Image
                src="/findys.jpg"
                alt="تطوير الذات - درجات النجاح"
                fill
                className="object-cover object-center"
              />
            </div>
          </motion.div>

          {/* النص */}
          <motion.div
            className="flex-1 text-right space-y-4"
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-block bg-white/15 rounded-2xl px-4 py-3 border border-white/40 shadow-sm">
              <h1 className="text-3xl md:text-4xl font-extrabold text-white">
                طَوِّرْ نَفْسَكَ مَعَ نَوْرَسْ
              </h1>
            </div>
            <p className="text-base md:text-lg text-sky-50/95 leading-relaxed max-w-xl ml-auto">
              خطوة صغيرة كل يوم تصنع منك نسخة أقوى وأهدأ. هنا زاويتك الآمنة…
              أهداف تطويرية، وعادات صحية تحافظ على عقلك وقلبك وجسمك.
            </p>
            <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm md:text-base text-sky-50 shadow-sm">
              <Sparkles className="w-5 h-5" />
              <span>ابنِ سلّمك الخاص نحو النسخة التي تحلم بها 🪜✨</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* زر عائم لفضفض مع نورس (أكبر + متحرّك) */}
      <motion.button
        type="button"
        onClick={() => setShowVent(true)}
        className="fixed z-40 right-3 bottom-24 md:bottom-28 inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm md:text-base px-4 py-2.5 rounded-3xl shadow-xl"
        animate={{ y: [0, -6, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-xl">🕊️</span>
        <span className="font-semibold">فضفض مع نَوْرَس</span>
      </motion.button>

      {/* محتوى الصفحة */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* الأهداف التطويرية */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Brain className="w-7 h-7 text-sky-700" />
              <h2 className="text-2xl md:text-3xl font-bold text-sky-900">
                ما هي أهدافك التطويرية؟
              </h2>
            </div>
            <span className="text-sm md:text-base text-sky-700 bg-sky-50 border border-sky-100 rounded-full px-3 py-1.5">
              اختر هدفًا واحدًا أو أكثر… ونَوْرَس يساعدك تبني عادات حولها خطوة
              خطوة.
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
            {DEV_GOALS.map((goal) => {
              const isSelected = goal.id === selectedGoalId;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() =>
                    setSelectedGoalId(
                      isSelected ? null : (goal.id as DevGoalId)
                    )
                  }
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 bg-sky-50/80 px-3 py-3.5 text-base transition shadow-sm ${
                    goal.colorClass
                  } ${
                    isSelected
                      ? "bg-emerald-50 border-emerald-500 shadow-md"
                      : "hover:bg-white"
                  }`}
                >
                  <span className="text-3xl">{goal.emoji}</span>
                  <span className="font-semibold text-sky-900">
                    {goal.title}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedGoal && (
            <div className="mt-5 bg-sky-50 border border-sky-100 rounded-3xl px-5 py-4 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedGoal.emoji}</span>
                <div>
                  <p className="text-lg md:text-xl font-bold text-sky-900">
                    {selectedGoal.title}
                  </p>
                  <p className="text-base text-sky-800/90">
                    {selectedGoal.description}
                  </p>
                </div>
              </div>
              <ul className="list-disc pr-6 text-base text-sky-900 space-y-1.5 mt-1">
                {selectedGoal.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm md:text-base text-emerald-700 flex items-center gap-2">
                <HeartHandshake className="w-5 h-5" />
                <span>
                  نَوْرَس معك في هذا الهدف… لا تضغط نفسك، خطوة صغيرة يوميًا تكفي
                  ✨
                </span>
              </p>
            </div>
          )}
        </section>

        {/* عاداتك الصحية + أكلات العقل */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Smile className="w-8 h-8 text-emerald-500" />
            <h2 className="text-2xl md:text-3xl font-bold text-sky-900">
              عاداتك الصحيّة هذا اليوم
            </h2>
          </div>

          {/* نقاط توعوية عامة */}
          <div className="bg-sky-50/80 border border-sky-100 rounded-2xl px-4 py-3.5">
            <ul className="list-disc pr-5 space-y-1.5 text-base text-sky-900 leading-relaxed">
              <li>
                😴 <strong>النوم الكافي (٧–٩ ساعات)</strong> يغسل دماغك من
                التوتر، يقوّي الذاكرة والتركيز، ويجعل مزاجك أهدأ وقت المذاكرة.
              </li>
              <li>
                💧 <strong>شرب الماء ٦–٨ أكواب</strong> يزيد التركيز، يخفف
                الصداع والخمول، ويجعل جسمك ودماغك يشتغلان كما يجب.
              </li>
              <li>
                🚶‍♀️ <strong>الحركة اليومية ٢٠–٣٠ دقيقة</strong> (مشي، تمطيط،
                صعود درج…) ترفع هرمونات السعادة، وتنعش مزاجك وتساعدك تكمل دراسة
                بدون إحساس أنك “مطحون”.
              </li>
            </ul>
          </div>

          {/* الكروت الثلاثة */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-2">
            {/* النوم */}
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-3xl border border-indigo-200 p-4 space-y-3 min-h-[200px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-lg font-semibold text-sky-900">
                  <Moon className="w-6 h-6 text-indigo-600" />
                  <span>ساعات النوم (آخر ليلة)</span>
                </div>
                <div className="flex items-center gap-2 text-lg">
                  <span className="text-2xl">{sleepEmoji}</span>
                  <span className="font-bold text-indigo-700">
                    {sleepHours} ساعة
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <p className="text-sm md:text-base text-indigo-900/90">
                حرّك المؤشّر حسب نومك الليلة الماضية… ونَوْرَس يخبرك في الملخّص
                إذا كان نومك ممتازًا أو بحاجة تحسين.
              </p>
            </div>

            {/* الماء */}
            <div className="bg-gradient-to-r from-sky-50 to-sky-100 rounded-3xl border border-sky-200 p-4 space-y-3 min-h-[200px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-lg font-semibold text-sky-900">
                  <Droplets className="w-6 h-6 text-sky-600" />
                  <span>أكواب الماء اليوم</span>
                </div>
                <div className="flex items-center gap-2 text-lg">
                  <span className="text-2xl">{waterEmoji}</span>
                  <span className="font-bold text-sky-700">
                    {waterGlasses} كوب
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setWaterGlasses((g) => Math.max(0, g - 1))
                  }
                  className="w-9 h-9 rounded-full border border-sky-300 bg-white text-sky-900 text-xl leading-none"
                >
                  -
                </button>
                <div className="flex-1 flex flex-wrap gap-1.5 justify-center">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setWaterGlasses(i + 1)}
                      className={`w-8 h-8 rounded-full text-sm flex items-center justify-center ${
                        i < waterGlasses
                          ? "bg-sky-500 text-white"
                          : "bg-sky-50 text-sky-400 border border-sky-100"
                      }`}
                    >
                      💧
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setWaterGlasses((g) => Math.min(10, g + 1))
                  }
                  className="w-9 h-9 rounded-full border border-sky-300 bg-white text-sky-900 text-xl leading-none"
                >
                  +
                </button>
              </div>
              <p className="text-sm md:text-base text-sky-900/90">
                كل كوب تضيفه هنا هو نقطة تركيز زيادة لدماغك اليوم 💧🧠
              </p>
            </div>

            {/* الحركة */}
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-3xl border border-emerald-200 p-4 space-y-3 min-h-[200px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-lg font-semibold text-sky-900">
                  <Footprints className="w-6 h-6 text-emerald-600" />
                  <span>دقائق الحركة اليوم</span>
                </div>
                <div className="flex items-center gap-2 text-lg">
                  <span className="text-2xl">{moveEmoji}</span>
                  <span className="font-bold text-emerald-700">
                    {movementMinutes} دقيقة
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={movementMinutes}
                onChange={(e) =>
                  setMovementMinutes(Number(e.target.value))
                }
                className="w-full accent-emerald-500"
              />
              <p className="text-sm md:text-base text-emerald-900/90">
                حتى ٢٠ دقيقة مشي داخل البيت أو حول الحي تكفي تجعل جسمك يصحصح
                ومزاجك يتهوّى 🌿✨
              </p>
            </div>
          </div>

          {/* بوكس السناكات وأكلات العقل */}
          <div className="mt-4 bg-gradient-to-br from-amber-50 via-rose-50 to-sky-50 rounded-2xl border border-amber-200 px-4 py-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-base md:text-lg text-sky-900 flex items-center gap-2">
                <span className="text-xl">🍽️🧠</span>
                <span>سناكات وأكلات تُغذّي العقل وتساعد على الدراسة</span>
              </p>
              <div className="text-xs md:text-sm text-sky-700 bg-white/60 rounded-full px-3 py-1.5">
                اختر تقريبًا كيف كان أكلك اليوم ⬇️
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3 text-sm md:text-base text-sky-900 mt-1">
              <div className="space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <span>🥚🫐</span>
                  <span>أكلات تنشّط الدماغ</span>
                </p>
                <ul className="list-disc pr-4 space-y-1">
                  <li>بيض مسلوق أو عيون (بروتين للذاكرة).</li>
                  <li>تونة أو سمك مثل السلمون (دهون صحية للأعصاب).</li>
                  <li>توت وفواكه ملوّنة (مضادات أكسدة للمخ).</li>
                  <li>قليل من الشوكولاتة الداكنة لتحسين المزاج.</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <span>🥗</span>
                  <span>وجبات خفيفة صحّية</span>
                </p>
                <ul className="list-disc pr-4 space-y-1">
                  <li>لبنة أو جبنة مع خبز أسمر.</li>
                  <li>حمص أو فول مع خضار مقطّعة.</li>
                  <li>زبادي مع شوفان وفواكه.</li>
                  <li>حفنة مكسرات غير مملّحة.</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <span>🚫🥤</span>
                  <span>أشياء نخفّفها قدر الإمكان</span>
                </p>
                <ul className="list-disc pr-4 space-y-1">
                  <li>الشيبس والمقالي قبل الدراسة مباشرة.</li>
                  <li>المشروبات الغازية بكثرة.</li>
                  <li>حلويات ثقيلة وقت المذاكرة (تسبّب خمولًا).</li>
                </ul>
              </div>
            </div>

            {/* اختيار تقييم الأكل اليوم */}
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm md:text-base">
              <span className="text-sky-900 font-semibold">
                كيف تصف أكلك اليوم تقريبًا؟
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFoodQuality("low")}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    foodQuality === "low"
                      ? "bg-rose-500 text-white border-rose-600"
                      : "bg-white text-rose-700 border-rose-300"
                  }`}
                >
                  🥺 غير منظّم / خفيف
                </button>
                <button
                  type="button"
                  onClick={() => setFoodQuality("medium")}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    foodQuality === "medium"
                      ? "bg-amber-400 text-white border-amber-500"
                      : "bg-white text-amber-700 border-amber-300"
                  }`}
                >
                  🙂 متوسّط
                </button>
                <button
                  type="button"
                  onClick={() => setFoodQuality("high")}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    foodQuality === "high"
                      ? "bg-emerald-500 text-white border-emerald-600"
                      : "bg-white text-emerald-700 border-emerald-300"
                  }`}
                >
                  🤩 صحّي ومتنوّع
                </button>
              </div>
            </div>
          </div>

          {/* ملخص وتقييم صحي نهائي */}
          <div className="mt-4 bg-sky-50 rounded-2xl border border-sky-100 px-4 py-3.5 text-sm md:text-base text-sky-900 leading-relaxed space-y-2.5">
            <strong className="block mb-1 text-base md:text-lg">
              ملخّص يومك الصحي:
            </strong>

            <div className="space-y-1.5">
              <StatusRow
                label="النوم"
                emoji="😴"
                badge={healthEvaluation.sleep.badge}
                text={healthEvaluation.sleep.label}
              />
              <StatusRow
                label="شرب الماء"
                emoji="💧"
                badge={healthEvaluation.water.badge}
                text={healthEvaluation.water.label}
              />
              <StatusRow
                label="الحركة"
                emoji="🚶‍♀️"
                badge={healthEvaluation.move.badge}
                text={healthEvaluation.move.label}
              />
              <StatusRow
                label="الأكل"
                emoji="🍽️"
                badge={healthEvaluation.food.badge}
                text={healthEvaluation.food.label}
              />
            </div>
          </div>
        </section>
      </main>

      {/* نافذة فضفض مع نورس */}
      <AnimatePresence>
        {showVent && (
          <motion.div
            className="fixed z-50 right-3 bottom-3 w-[min(460px,calc(100%-1.5rem))]"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
          >
            <div className="bg-gradient-to-br from-pink-50 via-rose-50 to-sky-50 rounded-3xl border border-rose-200 shadow-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="w-6 h-6 text-rose-500" />
                  <h2 className="text-base md:text-lg font-bold text-sky-900">
                    فضفض لنَوْرَس… هنا زاويتك الآمنة 🤍
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVent(false)}
                  className="w-8 h-8 rounded-full bg-white/80 border border-rose-200 flex items-center justify-center text-rose-500 hover:bg-rose-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm md:text-base text-sky-800/90">
                اكتب كل ما في قلبك: تعب، خوف، فرحة، إنجاز… نَوْرَس لن يحكم
                عليك، بل يواسيك ويدعمك بكلمات حقيقية. 🫂
              </p>

              <textarea
                value={ventText}
                onChange={(e) => setVentText(e.target.value)}
                rows={5}
                className="w-full text-sm md:text-base bg-white/90 border border-pink-200 rounded-2xl px-3 py-2.5 outline-none focus:border-pink-400 shadow-sm"
                placeholder="اكتب هنا ما تشعر به الآن…"
              />

              <button
                type="button"
                onClick={handleVent}
                className="inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-sm md:text-base px-4 py-2.5 rounded-full shadow-md"
              >
                <span>🕊️</span>
                <span>خَلِّ نَوْرَس يردّ عليك</span>
              </button>

              {replyText && (
                <div className="mt-2 flex gap-2 items-start">
                  <div className="text-3xl pt-1">💌</div>
                  <div className="relative bg-white border border-rose-100 rounded-2xl px-3.5 py-2.5 text-sm md:text-base text-sky-900 leading-relaxed shadow-sm">
                    <p className="font-semibold mb-1">ردّ نَوْرَس عليك:</p>
                    <p>{replyText}</p>
                    <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white border-b border-r border-rose-100 rotate-45" />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* صف صغير لحالة كل عادة */
function StatusRow({
  label,
  emoji,
  badge,
  text,
}: {
  label: string;
  emoji: string;
  badge: "bad" | "ok" | "good";
  text: string;
}) {
  const badgeClass =
    badge === "good"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : badge === "bad"
      ? "bg-rose-100 text-rose-800 border-rose-200"
      : "bg-amber-100 text-amber-800 border-amber-200";

  const badgeText =
    badge === "good"
      ? "ممتاز"
      : badge === "bad"
      ? "بحاجة تحسين"
      : "متوسّط";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 text-sm md:text-base font-semibold text-sky-900">
        <span>{emoji}</span>
        <span>{label}</span>
        <span
          className={`ml-1 px-2 py-0.5 rounded-full border text-[11px] md:text-xs ${badgeClass}`}
        >
          {badgeText}
        </span>
      </div>
      <p className="text-sm md:text-base text-sky-800/90">{text}</p>
    </div>
  );
}
