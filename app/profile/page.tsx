"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { BACKEND } from "@/app/lib/config";


type NoteStyle = {
  bg: "white" | "sky" | "yellow" | "green";
  size: "sm" | "md" | "lg";
  weight: "normal" | "bold";
};

type SavedNote = {
  id: number;
  text: string;
  createdAt: string;
  sticker: string | null;
};

// --------- خيارات الأسئلة ---------
const traitOptions = [
  { value: "discipline", label: "الانضباط في الدراسة" },
  { value: "focus", label: "التركيز أثناء المذاكرة" },
  { value: "confidence", label: "الثقة بالنفس" },
  { value: "time", label: "إدارة الوقت" },
  { value: "patience", label: "الصبر والمثابرة" },
];

const traitTips: Record<string, string[]> = {
  discipline: [
    "ابدأ كل يوم بقائمة مهام قصيرة وواضحة، ولا تضع أهدافًا كثيرة دفعة واحدة.",
    "حدّد وقتًا ثابتًا للمذاكرة يوميًا، حتى لو كان ٣٠ دقيقة، واعتبره موعدًا مهمًّا لا يؤجَّل.",
    "اجعل جوالك بعيدًا عنك أو على وضع الطيران خلال وقت الدراسة.",
  ],
  focus: [
    "اختر مكانًا هادئًا ومُرتّبًا، وابتعد عن الأماكن التي تربطها بعادات التشتّت.",
    "ذاكر في جلسات ٢٥–٣٠ دقيقة ثم خُذ استراحة ٥ دقائق لتحافظ على تركيزك.",
    "استخدم ورقة جانبية تكتب فيها أي فكرة تشتّتك ثم ارجع لها بعد انتهاء الجلسة.",
  ],
  confidence: [
    "ذكّر نفسك بما أنجزته سابقًا، ولو كان بسيطًا، واكتب إنجازاتك في ورقة خاصة.",
    "اسأل وتعلّم بدون خجل؛ السؤال لا يعني أنك ضعيف بل أنك تريد أن تتقوّى.",
    "قسّم الأهداف الكبيرة إلى خطوات صغيرة، وكل خطوة تنهيها سترفع ثقتك بنفسك.",
  ],
  time: [
    "قسّم يومك لكتل زمنية: دراسة – راحة – وجبات – نوم، وحاول تلتزم بها قدر الإمكان.",
    "استخدم جدولًا أسبوعيًا تكتب فيه المواد حسب أهميتها وقرب امتحاناتها.",
    "تعلّم تقول (لا) للأشياء التي تسرق وقتك بدون فائدة، خاصة وقت الامتحانات.",
  ],
  patience: [
    "ذكّر نفسك أن التقدّم الحقيقي يكون تدريجي، وليس قفزة في يوم واحد.",
    "عندما تتعب، خُذ استراحة قصيرة بدل ما تترك المادة تمامًا.",
    "اربط تعبك بدعاء وخطّة واضحة، وتذكّر أن الله لا يضيع تعب أحد.",
  ],
};

const studyStyleOptions = [
  { value: "fast-mem", label: "سريع الحفظ لكن أنسى بسرعة" },
  { value: "slow-deep", label: "أحفظ ببطء لكن أفهم بعمق" },
  { value: "visual", label: "أتعلّم أفضل بالرسوم والمخططات" },
  { value: "audio", label: "أتعلّم أفضل بالشرح الصوتي" },
  { value: "practice", label: "أتعلّم أفضل بحل الأسئلة والتطبيق" },
];

const studyStyleTips: Record<string, string[]> = {
  "fast-mem": [
    "اربط كل فكرة بمثال أو صورة ذهنية حتى تثبت أكثر في الذاكرة.",
    "راجع المادة على فترات متباعدة (اليوم – بعد ٣ أيام – بعد أسبوع).",
    "لا تعتمد على الحفظ فقط؛ حاول تفهم الفكرة بكلماتك الخاصة.",
  ],
  "slow-deep": [
    "استغل قوّتك في الفهم العميق، لكن خصّص وقتًا كافيًا لكل مادة.",
    "قبل الامتحان ركّز على الأسئلة المتكررة والنقاط الأساسية حتى لا يضيع وقتك.",
    "لخّص كل درس في صفحة واحدة فقط تُجبرك على اختيار الأهم.",
  ],
  visual: [
    "استخدم الألوان والمخططات الذهنية والجداول لكل درس مهم.",
    "حوّل القوانين أو التعاريف لرسوم بسيطة تسهّل تذكّرها.",
    "جرّب أن تشرح الدرس لصديق باستخدام رسمة على ورقة.",
  ],
  audio: [
    "اسمع شروحات صوتية/فيديو ثم اكتب النقاط الرئيسية بيدك.",
    "جرّب أن تسجّل صوتك وأنت تشرح الدرس لنفسك وتعيد سماعه.",
    "اربط كل مفهوم بجملة قصيرة تسمعها في بالك عند المراجعة.",
  ],
  practice: [
    "ابدأ الدرس بفهم سريع ثم انتقل مباشرة لحل الأسئلة والتدريبات.",
    "ركّز على أسئلة السنوات السابقة والنماذج الرسمية.",
    "بعد كل خطأ في الحل، اكتب: لماذا أخطأت؟ وكيف أصححه في المرة القادمة؟",
  ],
};

const badHabitOptions = [
  { value: "phone", label: "استخدام الجوال المتكرر أثناء الدراسة" },
  { value: "late", label: "تأجيل الدراسة لوقت متأخر من الليل" },
  { value: "cram", label: "تجميع كل الدراسة ليلة الامتحان" },
  { value: "multi", label: "الدراسة مع فتح أكثر من شيء في نفس الوقت" },
  { value: "no-plan", label: "الدراسة بدون خطة أو جدول واضح" },
];

const badHabitTips: Record<string, string[]> = {
  phone: [
    "⚠️ الجوال يسرق تركيزك بدون ما تشعر؛ حدّد وقتًا خاصًا لاستخدامه بعيدًا عن الدراسة.",
    "✅ ضع الجوال في غرفة أخرى أو على وضع الطيران وقت المذاكرة.",
    "✅ ذكّر نفسك أن ساعة تركيز حقيقية أفضل من ٣ ساعات مع تشتّت.",
  ],
  late: [
    "⚠️ السهر الطويل يضعف تركيزك حتى لو درست ساعات كثيرة.",
    "✅ حاول تقدّم وقت دراستك تدريجيًا إلى العصر أو المساء المبكّر.",
    "✅ خصّص آخر ساعة قبل النوم للاسترخاء لا للدراسة الثقيلة.",
  ],
  cram: [
    "⚠️ حشر كل الدراسة في ليلة الامتحان يسبّب توتر ونسيان سريع.",
    "✅ راجع كل درس مراجعة خفيفة أولًا بأول على مدار الأسبوع.",
    "✅ اجعل ليلة الامتحان للمراجعة السريعة والنوم الجيّد فقط.",
  ],
  multi: [
    "⚠️ فتح أكثر من مهمّة في نفس الوقت يخلي دماغك مشتّت وغير مستقر.",
    "✅ في كل جلسة ركّز على نشاط واحد فقط: قراءة، تلخيص، أو حل أسئلة.",
    "✅ أغلق البرامج/التبويبات التي لا تحتاجها في هذه الجلسة الدراسية.",
  ],
  "no-plan": [
    "⚠️ الدراسة بدون خطة تجعل اليوم ينتهي وأنت مش عارف شو أنجزت.",
    "✅ اكتب جدولًا بسيطًا لثلاثة أيام فقط وركّز على الأهم فالأقل أهمية.",
    "✅ في نهاية اليوم عدّل خطة الغد حسب اللي أنجزته اليوم.",
  ],
};

const getLabel = (arr: { value: string; label: string }[], v: string) =>
  arr.find((o) => o.value === v)?.label || "لم يتم الاختيار بعد";

export default function ProfilePage() {
  const [selectedTrait, setSelectedTrait] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");
  const [selectedHabit, setSelectedHabit] = useState("");

  const [dream, setDream] = useState("");
  const [savedDream, setSavedDream] = useState("");

  const [noteText, setNoteText] = useState("");
  const [noteStyle, setNoteStyle] = useState<NoteStyle>({
    bg: "white",
    size: "md",
    weight: "normal",
  });
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [loaded, setLoaded] = useState(false);

  // فتح/إغلاق الأقسام
  const [openSelf, setOpenSelf] = useState(true);
  const [openDream, setOpenDream] = useState(false);
  const [openNotes, setOpenNotes] = useState(false);

  // تحميل من localStorage
  useEffect(() => {
    try {
      const rawCurrent = localStorage.getItem("nawras_note_current");
      if (rawCurrent) setNoteText(rawCurrent);

      const rawStyle = localStorage.getItem("nawras_note_style_v2");
      if (rawStyle) {
        const s = JSON.parse(rawStyle);
        setNoteStyle((old) => ({ ...old, ...s }));
      }

      const rawSaved = localStorage.getItem("nawras_note_log_v2");
      if (rawSaved) setSavedNotes(JSON.parse(rawSaved));

      const rawDream = localStorage.getItem("nawras_dream");
      if (rawDream) {
        setSavedDream(rawDream);
        setDream(rawDream);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_note_current", noteText);
  }, [loaded, noteText]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_note_style_v2", JSON.stringify(noteStyle));
  }, [loaded, noteStyle]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_note_log_v2", JSON.stringify(savedNotes));
  }, [loaded, savedNotes]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_dream", savedDream);
  }, [loaded, savedDream]);

  const bgClass =
    noteStyle.bg === "white"
      ? "bg-white"
      : noteStyle.bg === "sky"
      ? "bg-sky-50"
      : noteStyle.bg === "yellow"
      ? "bg-amber-50"
      : "bg-emerald-50";

  const sizeClass =
    noteStyle.size === "sm"
      ? "text-sm"
      : noteStyle.size === "lg"
      ? "text-lg"
      : "text-base";

  const weightClass =
    noteStyle.weight === "bold" ? "font-semibold" : "font-normal";

  const addNoteToLog = () => {
    if (!noteText.trim()) return;
    const newNote: SavedNote = {
      id: Date.now(),
      text: noteText.trim(),
      createdAt: new Date().toLocaleString("ar-JO"),
      sticker: selectedSticker,
    };
    setSavedNotes((prev) => [newNote, ...prev]);
    setNoteText("");
    setSelectedSticker(null);
  };

  const saveDream = () => {
    if (!dream.trim()) return;
    setSavedDream(dream.trim());
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#EAF6FF] text-sky-950">
      {/* الهيدر */}
            {/* الهيدر */}
      <header className="sticky top-0 z-40 bg-[#FFE0B3] border-b border-amber-300">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <motion.div
            className="flex items-center gap-3 font-extrabold text-sky-900 text-xl md:text-2xl"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative">
              <Image
                src="/landing-hero.png"
                alt="شعار نورس"
                width={52}
                height={52}
                className="rounded-full shadow-md"
              />
              <span className="absolute -top-3 -left-2 text-xl">🎓</span>
            </div>
            <span>نَوْرَس</span>
          </motion.div>

          {/* شريط أفقي للصفحات مع أيقونات */}
          <div className="ms-auto flex items-center gap-2">
            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 bg-sky-900 text-white text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-800 transition"
            >
              
              <span>جدولك الدراسي</span>
              <span>📅</span>
            </Link>

            <Link
              href="/questions"
              className="inline-flex items-center gap-2 bg-sky-900 text-white text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-800 transition"
            >
              
              <span>صفحة الأسئلة</span>
              <span>❓</span>
            </Link>

            <Link
              href="/study-tips"
              className="inline-flex items-center gap-2 bg-sky-900 text-white text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-800 transition"
            >
              
              <span>طرق المذاكرة الصحيّة</span>
              <span>📘</span>
            </Link>
          </div>
        </div>
      </header>


            {/* الهيرو */}
<section className="bg-[#FF9100] text-white">
  <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col lg:flex-row items-center gap-8">

    {/* الكلام – ينزل ببطء */}
    <motion.div
      className="flex-1 text-center lg:text-right space-y-4"
      initial={{ opacity: 0, y: -60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white">
        حَلِّق مع نَوْرَس
      </h1>
      <h2 className="text-xl md:text-2xl font-semibold text-[#FFF7E6]">
        مرحبًا بك في مساحة التطوّر مع نَوْرَس
      </h2>
      <p className="text-base md:text-lg font-semibold text-[#FFF3D6]">
        هنا تفكّر بهدوء في نفسك كطالب: صفاتك التي تريد تطويرها، نقاط قوّتك
        وضعفك، وعاداتك السلبية… ثم تكتب حلمك، ونَوْرَس يساعدك تظل قريبًا
        منه كل يوم.
      </p>
    </motion.div>

    {/* الصورة – تنزل ببطء بعد الكلام */}
    <motion.div
      className="flex-1 flex justify-center lg:justify-end"
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
    >
      <div className="relative w-full max-w-xl h-56 md:h-72 lg:h-80 rounded-3xl overflow-hidden bg-white shadow-[0_16px_45px_rgba(15,23,42,0.25)]">
        <Image
          src="/PROFILEPIC10.png"
          alt="طالب يفكّر في مستقبله"
          fill
          className="object-cover"
          priority
        />
      </div>
    </motion.div>

  </div>
</section>


      {/* المحتوى */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* كرت اكتشف نفسك مع نورس */}
        <section className="space-y-4">
          <button
            type="button"
            onClick={() => setOpenSelf((v) => !v)}
            className="w-full bg-white rounded-3xl border border-sky-100 shadow-sm px-5 py-4 flex items-center justify-between gap-3 hover:bg-sky-50 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧭</span>
              <div className="text-right">
                <div className="text-base md:text-lg font-bold text-sky-900">
                  اكتشف نفسك مع نَوْرَس
                </div>
                <div className="text-xs md:text-sm text-sky-800/80">
                  أسئلة بسيطة تساعدك تفهم نفسك كطالب وتختار نصائح تناسبك.
                </div>
              </div>
            </div>
            <span className="text-xl text-sky-700">
              {openSelf ? "▾" : "▸"}
            </span>
          </button>

          {openSelf && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* الأسئلة الثلاثة */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* الصفة */}
                <div className="bg-sky-50 rounded-3xl border border-sky-100 shadow-sm p-5 md:p-6 space-y-4">
                  <h2 className="text-base md:text-lg font-bold text-sky-900">
                    1) أكثر صفة تريد أن تطوّرها في نفسك كطالب؟
                  </h2>
                  <p className="text-xs md:text-sm text-sky-800/80">
                    اختر من القائمة، وستظهر تحتها نصائح عملية بشكل متسلسل تساعدك
                    تطوّر نفسك خطوة خطوة.
                  </p>

                  <select
                    value={selectedTrait}
                    onChange={(e) => setSelectedTrait(e.target.value)}
                    className="w-full border border-sky-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
                  >
                    <option value="">اختر الصفة…</option>
                    {traitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {selectedTrait && (
                    <motion.ol
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 space-y-2.5 text-sm md:text-base text-sky-900"
                    >
                      {traitTips[selectedTrait].map((tip, idx) => (
                        <motion.li
                          key={idx}
                          className="bg-white border border-sky-100 rounded-2xl px-3 py-2"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * idx }}
                        >
                          {tip}
                        </motion.li>
                      ))}
                    </motion.ol>
                  )}
                </div>

                {/* أسلوب الدراسة */}
                <div className="bg-emerald-50 rounded-3xl border border-emerald-100 shadow-sm p-5 md:p-6 space-y-4">
                  <h2 className="text-base md:text-lg font-bold text-sky-900">
                    2) كيف تصف طريقة تعلّمك ونقاط قوّتك / ضعفك في الدراسة؟
                  </h2>
                  <p className="text-xs md:text-sm text-sky-800/80">
                    اختر وصفًا قريبًا من شخصيتك، لتحصل على نصائح تناسب أسلوبك في
                    التعلّم.
                  </p>

                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full border border-emerald-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                  >
                    <option value="">اختر الوصف…</option>
                    {studyStyleOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {selectedStyle && (
                    <motion.ol
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 space-y-2.5 text-sm md:text-base text-sky-900"
                    >
                      {studyStyleTips[selectedStyle].map((tip, idx) => (
                        <motion.li
                          key={idx}
                          className="bg-white border border-emerald-100 rounded-2xl px-3 py-2"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * idx }}
                        >
                          {tip}
                        </motion.li>
                      ))}
                    </motion.ol>
                  )}
                </div>

                {/* العادة السلبية */}
                <div className="bg-amber-50 rounded-3xl border border-amber-100 shadow-sm p-5 md:p-6 space-y-4 lg:col-span-2">
                  <h2 className="text-base md:text-lg font-bold text-sky-900">
                    3) ما العادة التي تشعر أنها تؤثّر سلبًا على دراستك؟
                  </h2>
                  <p className="text-xs md:text-sm text-sky-800/80">
                    اختر عادة واحدة، لنقترح عليك جملة تحذير أولًا ثم عبارات
                    تأييد وحلول تساعدك تتخلّص منها.
                  </p>

                  <select
                    value={selectedHabit}
                    onChange={(e) => setSelectedHabit(e.target.value)}
                    className="w-full border border-amber-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                  >
                    <option value="">اختر العادة…</option>
                    {badHabitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {selectedHabit && (
                    <motion.ol
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 space-y-2.5 text-sm md:text-base text-sky-900"
                    >
                      {badHabitTips[selectedHabit].map((tip, idx) => {
                        const isWarning = tip.trim().startsWith("⚠️");
                        return (
                          <motion.li
                            key={idx}
                            className={`rounded-2xl px-3 py-2 ${
                              isWarning
                                ? "bg-amber-100 border border-amber-300"
                                : "bg-emerald-50 border border-emerald-200"
                            }`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * idx }}
                          >
                            {tip}
                          </motion.li>
                        );
                      })}
                    </motion.ol>
                  )}
                </div>
              </div>

              {/* جدول ملخص */}
              <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 md:p-6">
                <h2 className="text-lg md:text-xl font-bold text-sky-900 mb-3">
                  ملخّصك اليوم مع نَوْرَس
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm text-right border-collapse">
                    <thead>
                      <tr className="bg-sky-900 text-white">
                        <th className="px-3 py-2 border border-sky-800">
                          المحور
                        </th>
                        <th className="px-3 py-2 border border-sky-800">
                          إجابتك اليوم
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-sky-50">
                        <td className="px-3 py-2 border border-sky-100">
                          الصفة التي تريد تطويرها
                        </td>
                        <td className="px-3 py-2 border border-sky-100">
                          {selectedTrait
                            ? getLabel(traitOptions, selectedTrait)
                            : "لم تختَر صفة بعد."}
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-3 py-2 border border-sky-100">
                          طريقة تعلّمك ونقاط قوتك/ضعفك
                        </td>
                        <td className="px-3 py-2 border border-sky-100">
                          {selectedStyle
                            ? getLabel(studyStyleOptions, selectedStyle)
                            : "لم تختَر وصفًا بعد."}
                        </td>
                      </tr>
                      <tr className="bg-sky-50">
                        <td className="px-3 py-2 border border-sky-100">
                          عادة تؤثّر سلبًا على دراستك
                        </td>
                        <td className="px-3 py-2 border border-sky-100">
                          {selectedHabit
                            ? getLabel(badHabitOptions, selectedHabit)
                            : "لم تختَر عادة بعد."}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </motion.div>
          )}
        </section>

        {/* كرت حلمك مع نورس */}
        <section className="space-y-4">
          <button
            type="button"
            onClick={() => setOpenDream((v) => !v)}
            className="w-full bg-white rounded-3xl border border-sky-100 shadow-sm px-5 py-4 flex items-center justify-between gap-3 hover:bg-sky-50 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">🌟</span>
              <div className="text-right">
                <div className="text-base md:text-lg font-bold text-sky-900">
                  حُلمك مع نَوْرَس
                </div>
                <div className="text-xs md:text-sm text-sky-800/80">
                  اكتب حُلمك الكبير وخلّيه قدّامك دائمًا كتذكير جميل.
                </div>
              </div>
            </div>
            <span className="text-xl text-sky-700">
              {openDream ? "▾" : "▸"}
            </span>
          </button>

          {openDream && (
            <motion.section
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 md:p-6 space-y-4"
            >
              <h2 className="text-lg md:text-xl font-bold text-sky-900">
                ما هو حُلمك الأكبر الذي تريد أن تصل له؟
              </h2>
              <p className="text-xs md:text-sm text-sky-800/80">
                اكتب حلمك بوضوح، واحفظه ليبقى أمامك دائمًا كتذكير بأن تعبك اليوم
                ليس ضائعًا.
              </p>

              <div className="flex flex-col md:flex-row gap-3">
                <input
                  value={dream}
                  onChange={(e) => setDream(e.target.value)}
                  className="flex-1 border border-sky-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
                  placeholder="مثال: أدرس التخصص الذي أحبه في الجامعة بمعدل مميّز…"
                />
                <button
                  type="button"
                  onClick={saveDream}
                  className="whitespace-nowrap bg-sky-900 text-white px-4 py-2 rounded-xl text-xs md:text-sm hover:bg-sky-800"
                >
                  احفظ حُلمك
                </button>
              </div>

              {savedDream && (
                <motion.div
                  className="mt-3 rounded-3xl bg-gradient-to-r from-sky-900 via-sky-800 to-sky-900 text-white px-5 py-4 shadow-lg"
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <p className="text-xs md:text-sm text-sky-100 mb-1">
                    حُلمك المحفوظ مع نَوْرَس:
                  </p>
                  <p className="text-base md:text-lg font-semibold">
                    {savedDream}
                  </p>
                </motion.div>
              )}
            </motion.section>
          )}
        </section>

        {/* كرت مذكّراتك مع نورس */}
        <section className="space-y-4">
          <button
            type="button"
            onClick={() => setOpenNotes((v) => !v)}
            className="w-full bg-white rounded-3xl border border-sky-100 shadow-sm px-5 py-4 flex items-center justify-between gap-3 hover:bg-sky-50 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">📘</span>
              <div className="text-right">
                <div className="text-base md:text-lg font-bold text-sky-900">
                  ملاحظاتك ومذكّرتك مع نَوْرَس
                </div>
                <div className="text-xs md:text-sm text-sky-800/80">
                  افتح دفترك، غيّر الألوان والخط، واحفظ ملاحظاتك في سجل خاص.
                </div>
              </div>
            </div>
            <span className="text-xl text-sky-700">
              {openNotes ? "▾" : "▸"}
            </span>
          </button>

          {openNotes && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* دفتر الملاحظات */}
              <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 md:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h2 className="text-lg md:text-xl font-bold text-sky-900">
                    دفتر الملاحظات اليومية
                  </h2>
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    {/* حجم الخط */}
                    <select
                      value={noteStyle.size}
                      onChange={(e) =>
                        setNoteStyle((s) => ({
                          ...s,
                          size: e.target.value as NoteStyle["size"],
                        }))
                      }
                      className="border border-sky-200 rounded-full px-2 py-0.5 bg-white"
                    >
                      <option value="sm">صغير</option>
                      <option value="md">متوسط</option>
                      <option value="lg">كبير</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        setNoteStyle((s) => ({
                          ...s,
                          weight: s.weight === "bold" ? "normal" : "bold",
                        }))
                      }
                      className={`border border-sky-200 rounded-full px-3 py-0.5 font-semibold ${
                        noteStyle.weight === "bold"
                          ? "bg-sky-900 text-white"
                          : "bg-white text-sky-900"
                      }`}
                    >
                      B
                    </button>

                    <span className="mx-2 h-5 w-px bg-sky-200" />

                    <span className="text-sky-900/80">الخلفية:</span>
                    {["white", "sky", "yellow", "green"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          setNoteStyle((s) => ({
                            ...s,
                            bg: c as NoteStyle["bg"],
                          }))
                        }
                        className={`w-5 h-5 rounded-full border ${
                          noteStyle.bg === c ? "ring-2 ring-sky-500" : ""
                        } ${
                          c === "white"
                            ? "bg-white"
                            : c === "sky"
                            ? "bg-sky-50"
                            : c === "yellow"
                            ? "bg-amber-50"
                            : "bg-emerald-50"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* ستكرز */}
                <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm text-sky-800/90">
                  <span>✨ استكر الملاحظة:</span>
                  {["💪", "❤️", "📚", "🌙", "⭐"].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        setSelectedSticker((prev) =>
                          prev === emoji ? null : emoji
                        );
                        setNoteText((t) => (t ? `${t} ${emoji}` : emoji));
                      }}
                      className={`text-lg px-1 rounded-full ${
                        selectedSticker === emoji ? "ring-2 ring-sky-500" : ""
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                  <span className="text-[11px] md:text-xs text-sky-600">
                    الضغط على الإيموجي يضيفه داخل الملاحظة ويُحفظ مع السجل. ✨
                  </span>
                </div>

                {/* مربع الملاحظة */}
                <div
                  className={`relative rounded-2xl border border-sky-100 p-3 md:p-4 ${bgClass}`}
                >
                  {selectedSticker && (
                    <span className="absolute top-2 left-3 text-2xl opacity-70">
                      {selectedSticker}
                    </span>
                  )}
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    rows={6}
                    className={`w-full bg-transparent resize-none outline-none ${sizeClass} ${weightClass}`}
                    placeholder="اكتب هنا ملاحظاتك لليوم، أفكارك للدراسة، أو أي شيء تحب تتذكّره… 😊"
                  />
                </div>

                <div className="flex justify-between items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={addNoteToLog}
                    className="bg-sky-900 text-white px-4 py-2 rounded-full text-xs md:text-sm hover:bg-sky-800"
                  >
                    + إضافة إلى سجل الملاحظات
                  </button>
                  <span className="text-[11px] md:text-xs text-sky-700/80">
                    ✅ يتم حفظ ملاحظاتك تلقائيًا على جهازك، ويمكنك الرجوع لها في أي
                    وقت.
                  </span>
                </div>

                {savedNotes.length > 0 && (
                  <div className="mt-4 border-t border-sky-100 pt-3">
                    <h3 className="text-sm md:text-base font-semibold text-sky-900 mb-2">
                      سجل الملاحظات المحفوظة
                    </h3>
                    <ul className="space-y-2 max-h-64 overflow-y-auto pr-1 text-sm">
                      {savedNotes.map((n) => (
                        <li
                          key={n.id}
                          className="bg-sky-50 rounded-2xl px-3 py-2 flex flex-col gap-1"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] text-sky-700/80">
                              {n.createdAt}
                            </span>
                            {n.sticker && (
                              <span className="text-lg">{n.sticker}</span>
                            )}
                          </div>
                          <p className="whitespace-pre-wrap">{n.text}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* كرت الذهاب لطرق المذاكرة */}
              <section className="bg-gradient-to-r from-sky-900 via-sky-800 to-sky-900 rounded-3xl text-white p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-2 text-center md:text-right">
                  <h2 className="text-lg md:text-xl font-bold">
                    تحتاج أفكار مرتّبة لطرق المذاكرة الصحيّة؟
                  </h2>
                  <p className="text-sm md:text-base text-sky-100 leading-relaxed">
                    جهّزنا لك صفحة خاصّة بنصائح وخطوات بسيطة تساعدك تذاكر بطريقة
                    أذكى وأهدأ. تقدر توصل لها من هنا أو من صفحة الأسئلة.
                  </p>
                </div>
                <Link
                  href="/study-tips"
                  className="inline-flex items-center gap-2 bg-white text-sky-900 px-5 py-2.5 rounded-full text-sm md:text-base font-semibold shadow-md hover:bg-sky-50"
                >
                  <span>اذهب إلى طرق المذاكرة الصحيّة</span>
                  <span>📘</span>
                </Link>
              </section>
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
}
