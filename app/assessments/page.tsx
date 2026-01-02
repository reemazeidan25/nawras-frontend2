"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Brain, BookOpen, CheckCircle2 } from "lucide-react";

type Likert = 1 | 2 | 3 | 4 | 5;

// عناوين مقياس التركيز
const likertLabels = ["أبدًا", "نادرًا", "أحيانًا", "غالبًا", "دائمًا"];

// =================== الهيدر ===================
function NawrasHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[#FFE0B3] border-b border-amber-300">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* الشعار */}
        <motion.div
          className="flex items-center gap-3 font-extrabold text-sky-900 text-xl md:text-2xl"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="relative">
            <Image
              src="/landing-hero.png"
              alt="شعار نَوْرَس"
              width={52}
              height={52}
              className="rounded-full shadow-md"
            />
            {/* 🎓 على الجهة الثانية (اليسار) */}
            <span className="absolute -top-3 -left-2 text-xl">🎓</span>
          </div>
          <span>نَوْرَس</span>
        </motion.div>

        {/* روابط الصفحات */}
        <nav className="flex items-center gap-2 text-sm">
          <Link
            href="/questions"
            className="px-3 py-1 rounded-full bg-white/90 text-sky-900 border border-sky-200 hover:bg-white transition"
          >
            الرجوع إلى صفحة الأسئلة
          </Link>
          <Link
            href="/profile"
            className="px-3 py-1 rounded-full bg-sky-700 text-white hover:bg-sky-800 transition"
          >
            صفحتي الشخصية
          </Link>
        </nav>
      </div>
    </header>
  );
}

// =================== أسئلة التركيز ===================
const focusQuestions = [
  "أستطيع أن أبدأ الدراسة مباشرة بدون ما أضيع وقت طويل على الهاتف أو الترتيب.",
  "عندما أذاكر، نادرًا ما أفتح أكثر من تطبيق أو تبويب في نفس الوقت.",
  "إذا بدأ ذهني يسرح، أعرف كيف أرجع تركيزي خلال دقائق قليلة.",
  "أركز على صفحة أو سؤال واحد حتى أنتهي منه بدل ما أتنقل بسرعة بين أشياء كثيرة.",
  "أستطيع أن أستمر في المذاكرة 25–30 دقيقة بدون مقاطعة.",
  "قبل الامتحان، لا أضيع وقتي في القلق الزائد على حساب التركيز في الحل والتدرّب.",
  "عادةً أنهي الواجبات قبل موعدها، وليس في آخر لحظة.",
];

// =================== أسئلة عادات الدراسة ===================
type StudyQuestion = {
  id: number;
  question: string;
  type: "mcq" | "tf";
  options: string[];
  healthyAnswer: string;
};

const studyQuestions: StudyQuestion[] = [
  {
    id: 1,
    question: "عادةً متى أبدأ المذاكرة لامتحان مهم؟",
    type: "mcq",
    options: [
      "في الليلة السابقة مباشرة",
      "قبل الامتحان بيومين أو ثلاثة",
      "أوزع المذاكرة على أسبوع أو أكثر",
    ],
    healthyAnswer: "أوزع المذاكرة على أسبوع أو أكثر",
  },
  {
    id: 2,
    question:
      "عند المذاكرة، كيف أتعامل مع الهاتف ووسائل التواصل الاجتماعي؟",
    type: "mcq",
    options: [
      "مفتوح بجانبي وأتفقده كل دقائق",
      "أضعه على الصامت لكن يبقى قربي",
      "أبعده عني أو أستخدم وضع عدم الإزعاج",
    ],
    healthyAnswer: "أبعده عني أو أستخدم وضع عدم الإزعاج",
  },
  {
    id: 3,
    question: "كيف أتعامل مع مادة صعبة بالنسبة لي؟",
    type: "mcq",
    options: [
      "أتركها للنهاية وأركّز على المواد الأسهل",
      "أحاول أفهمها لوحدي فقط بدون مساعدة",
      "أطلب مساعدة (معلم، صديق، فيديوهات شرح) وأقسّمها لأجزاء صغيرة",
    ],
    healthyAnswer:
      "أطلب مساعدة (معلم، صديق، فيديوهات شرح) وأقسّمها لأجزاء صغيرة",
  },
  {
    id: 4,
    question: "في العادة، طريقة مذاكرتي هي:",
    type: "mcq",
    options: [
      "قراءة الكتاب بسرعة بدون حل أسئلة",
      "تلخيص + حل أسئلة من الكتاب أو بنك الأسئلة",
      "الاعتماد على ملخصات جاهزة فقط",
    ],
    healthyAnswer: "تلخيص + حل أسئلة من الكتاب أو بنك الأسئلة",
  },
  {
    id: 5,
    question: "أستخدم نماذج امتحانات سابقة أو أسئلة وزارية في مذاكرتي.",
    type: "tf",
    options: ["نادراً أو أبدًا", "أحياناً", "غالباً أو دائماً"],
    healthyAnswer: "غالباً أو دائماً",
  },
  {
    id: 6,
    question:
      "أنام عدد ساعات كافٍ (٦–٨ ساعات) في الأيام العادية وأيام الامتحانات.",
    type: "tf",
    options: ["نادراً", "أحياناً", "غالباً"],
    healthyAnswer: "غالباً",
  },
  {
    id: 7,
    question: "أغيّر مكان جلوسي كل بضع دقائق، أو أذاكر على السرير معظم الوقت.",
    type: "tf",
    options: ["صحيح جداً", "أحياناً", "لا، غالباً أذاكر على مكتب ثابت ومريح"],
    healthyAnswer: "لا، غالباً أذاكر على مكتب ثابت ومريح",
  },
  {
    id: 8,
    question: "إذا كان عندي أكثر من امتحان، كيف أنظم جدولي؟",
    type: "mcq",
    options: [
      "أبدأ بالأقرب فقط والباقي بعدين",
      "أخطط لليوم فقط بدون نظرة للأسبوع كامل",
      "أرتب خطة للأسبوع حسب مواعيد الامتحانات وأهمية المواد",
    ],
    healthyAnswer:
      "أرتب خطة للأسبوع حسب مواعيد الامتحانات وأهمية المواد",
  },
  {
    id: 9,
    question:
      "خلال المذاكرة، أعمل استراحات قصيرة (٥–١٠ دقائق) بين الجلسات.",
    type: "tf",
    options: ["نادراً", "أحياناً", "بشكل منتظم تقريباً"],
    healthyAnswer: "بشكل منتظم تقريباً",
  },
  {
    id: 10,
    question:
      "عندما أُخطئ في امتحان أو واجب، ماذا أفعل غالباً؟",
    type: "mcq",
    options: [
      "أتجاهل الخطأ وأركز على العلامة فقط",
      "أغضب وألوم نفسي ثم أنسى",
      "أراجع سبب الخطأ وأحاول ما أكرّره في الامتحان القادم",
    ],
    healthyAnswer:
      "أراجع سبب الخطأ وأحاول ما أكرّره في الامتحان القادم",
  },
  {
    id: 11,
    question:
      "غالباً أذاكر في وقت متأخر جداً من الليل حتى وأنا مرهق/ة.",
    type: "tf",
    options: ["نعم، كثيراً", "أحياناً", "نادراً، أفضّل المذاكرة وأنا مرتاح/ة"],
    healthyAnswer: "نادراً، أفضّل المذاكرة وأنا مرتاح/ة",
  },
  {
    id: 12,
    question:
      "قبل الامتحان، أراجع على شكل أسئلة وأجوبة أو مخططات ذهنية بدل قراءة متواصلة للكتاب.",
    type: "tf",
    options: ["نادراً", "أحياناً", "غالباً"],
    healthyAnswer: "غالباً",
  },
];

export default function AssessmentsPage() {
  const [activeTest, setActiveTest] = useState<"focus" | "study">("focus");

  const [focusAnswers, setFocusAnswers] = useState<Likert[]>(
    Array(focusQuestions.length).fill(3) as Likert[]
  );
  const [focusResult, setFocusResult] = useState<string | null>(null);

  const [studyAnswers, setStudyAnswers] = useState<Record<number, string>>({});
  const [studyResult, setStudyResult] = useState<string | null>(null);

  const handleFocusChange = (index: number, value: Likert) => {
    const copy = [...focusAnswers];
    copy[index] = value;
    setFocusAnswers(copy);
  };

  const handleStudyChange = (id: number, option: string) => {
    setStudyAnswers((prev) => ({ ...prev, [id]: option }));
  };

  const calculateFocus = () => {
    const avg =
      focusAnswers.reduce((sum, v) => sum + v, 0) / focusAnswers.length;

    let title = "";
    let desc = "";

    if (avg >= 4.2) {
      title = "مستوى تركيزك عالٍ جداً 🎯";
      desc =
        "يبدو أنك قادر على التحكم في الملهيات، وتعرف كيف تنظم وقتك وتستعيد تركيزك بسرعة. حافظ على هذه العادات، وشاركها مع زملائك إذا احتاجوا مساعدة.";
    } else if (avg >= 3.2) {
      title = "تركيزك جيّد لكن فيه مساحات ممكن تتحسن 🙂";
      desc =
        "أحياناً تسيطر على تركيزك، وأحياناً المشتتات تكسب الجولة. جرّب أن تضبط الهاتف، وتستخدم جلسات مذاكرة قصيرة مع استراحات، وتبتعد عن كثرة الانتقال بين التطبيقات.";
    } else {
      title = "تواجه صعوبة واضحة في التركيز 😕";
      desc =
        "من إجاباتك، المشتتات والضغط وسحب الهاتف يأخذون جزء كبير من وقتك الدراسي. ابدأ بخطوات صغيرة: اختر مكان ثابت وهادئ، استخدم مؤقّت لجلسات ٢٠–٢٥ دقيقة، وابعد الهاتف قدر الإمكان وقت المذاكرة.";
    }

    setFocusResult(`${title}\n\n${desc}`);
  };

  const calculateStudy = () => {
    let healthyCount = 0;
    studyQuestions.forEach((q) => {
      if (studyAnswers[q.id] === q.healthyAnswer) healthyCount += 1;
    });

    const total = studyQuestions.length;
    const percent = Math.round((healthyCount / total) * 100);
    const badHabits = total - healthyCount;

    let msg =
      `عدد العادات الدراسية الصحية عندك: ${healthyCount} من ${total} (${percent}٪).\n` +
      `ويوجد تقريباً ${badHabits} عادات تحتاج تعديل أو تحسين.\n\n`;

    if (percent >= 80) {
      msg +=
        "عادات مذاكرتك قوية جداً 👏 أنت قريب من الصورة المثالية: تخطيط مسبق، استخدام أسئلة سابقة، تنظيم وقت النوم والراحة، وتقليل الملهيات. حافظ على هذا المستوى وحاول تثبيته حتى أيام الضغط.";
    } else if (percent >= 55) {
      msg +=
        "عندك أساس جيد، لكن في عادات معيّنة تسحبك لورا (مثل التأجيل، السهر، أو استخدام الهاتف أثناء الدراسة). لو حسّنت ٣–٤ نقاط فقط، مستواك الدراسي رح يتحسن بشكل واضح.";
    } else {
      msg +=
        "يبدو أن طريقة مذاكرتك حالياً فيها عادات كثيرة متعبة لك وغير فعالة. لا يعني أنك طالب سيئ، بالعكس: يعني أنك محتاج خطة جديدة. ابدأ بتغيير عادة أو عادتين فقط: مثل النوم الكافي، إبعاد الهاتف، أو البدء بالمواد الصعبة مبكراً.";
    }

    msg +=
      "\nبعد قراءة النتيجة، جرّب تزور صفحة «طرق الدراسة» في نَوْرَس، وابنِ لنفسك روتين يناسبك خطوة خطوة.";

    setStudyResult(msg);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#EAF6FF] text-sky-950">
      <NawrasHeader />

      {/* ===== الهيرو: صورة تتحرك والكلام يسلايد من اليمين ===== */}
            {/* ===== الهيرو: صورة على جهة والكلام جنبها زي المواقع ===== */}
      <section className="bg-sky-600 text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 flex flex-col-reverse lg:flex-row items-center gap-10">
          {/* النص – يكون على اليمين في الشاشات الكبيرة */}
          <motion.div
  className="w-full lg:w-1/2 text-right space-y-4"
  initial={{ opacity: 0, x: 40 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.7, ease: "easeOut" }}
>
  <h1 className="text-2xl md:text-4xl font-extrabold leading-snug">
    اختبار التركيز  
    <br className="hidden md:block" /> وتحليل عادات المذاكرة
  </h1>

  {/* الجمل الجديدة المختصرة */}
  <div className="space-y-2 text-base md:text-lg text-sky-50/95 font-medium leading-relaxed">
    <p>هذا الاختبار يساعدك تفهم <strong>قدرتك على التركيز</strong> وكيف تتعامل مع المشتتات.</p>
    <p>وتعرف <strong>عادات دراستك</strong>: هل هي فعّالة؟ ولا بتسحب وقتك بدون فائدة.</p>
    <p>الهدف إنك تكتشف <strong>شو اللي لازم تطوّره</strong> وخطوات بسيطة تحسن أداءك.</p>
  </div>
</motion.div>


          {/* الصورة – على اليسار في الشاشات الكبيرة */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-start">
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="bg-sky-50/95 rounded-3xl p-4 shadow-lg max-w-md w-full"
            >
              <div className="overflow-hidden rounded-2xl">
                <Image
                  src="/focus.png"
                  alt="تركيز أثناء الدراسة"
                  width={480}
                  height={300}
                  className="w-full h-56 object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* اختيار نوع الاختبار */}
        <section className="mt-2">
          <p className="text-sm md:text-base text-sky-900 text-center mb-4 font-semibold">
            اختر نوع الاختبار الذي تريد البدء به:
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => setActiveTest("focus")}
              className={`flex items-center justify-between rounded-2xl border px-4 py-4 shadow-sm transition bg-white ${
                activeTest === "focus"
                  ? "border-sky-600 ring-2 ring-sky-100"
                  : "border-sky-100 hover:border-sky-300"
              }`}
            >
              <div className="flex-1 text-right pr-2">
                <h2 className="text-base md:text-lg font-bold text-sky-900 mb-1">
                  اختبار التركيز
                </h2>
                <p className="text-xs md:text-sm text-zinc-600 leading-relaxed">
                  يقيس قدرتك على مقاومة المشتتات، والاستمرار في المذاكرة بدون
                  انقطاع متكرر.
                </p>
              </div>
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-sky-600 flex items-center justify-center text-white shadow-md ml-2">
                <Brain className="w-7 h-7" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTest("study")}
              className={`flex items-center justify-between rounded-2xl border px-4 py-4 shadow-sm transition bg-white ${
                activeTest === "study"
                  ? "border-sky-600 ring-2 ring-sky-100"
                  : "border-sky-100 hover:border-sky-300"
              }`}
            >
              <div className="flex-1 text-right pr-2">
                <h2 className="text-base md:text-lg font-bold text-sky-900 mb-1">
                  اختبار عادات الدراسة
                </h2>
                <p className="text-xs md:text-sm text-zinc-600 leading-relaxed">
                  يكشف لك أي عادات دراسية عندك فعّالة، وأيها تضيّع وقتك وتقلل من
                  استفادتك.
                </p>
              </div>
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-sky-600 flex items-center justify-center text-white shadow-md ml-2">
                <BookOpen className="w-7 h-7" />
              </div>
            </button>
          </div>
        </section>

        {/* اختبار التركيز */}
        {activeTest === "focus" && (
          <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 md:p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-5 h-5 text-sky-600" />
              <h3 className="text-base md:text-lg font-bold text-sky-900">
                أولًا: اختبار التركيز والانتباه
              </h3>
            </div>
            <p className="text-xs md:text-sm text-zinc-600 mb-2">
              اختر الإجابة الأقرب لوضعك الحالي باستخدام المقياس:
              <br />
              <span className="font-medium">
                أبدًا – نادرًا – أحيانًا – غالبًا – دائمًا.
              </span>
            </p>

            <div className="space-y-3">
              {focusQuestions.map((q, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-sky-100 bg-sky-50/60 p-3"
                >
                  <p className="text-sm md:text-base mb-2 font-medium">
                    {i + 1}. {q}
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px] md:text-xs">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handleFocusChange(i, v as Likert)}
                        className={`px-3 py-1.5 rounded-full border transition ${
                          focusAnswers[i] === v
                            ? "bg-sky-600 text-white border-sky-600"
                            : "bg-white text-zinc-700 border-zinc-200 hover:bg-sky-50"
                        }`}
                      >
                        {likertLabels[v - 1]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={calculateFocus}
              className="mt-2 w-full md:w-auto px-6 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm md:text-base font-bold"
            >
              عرض نتيجة التركيز
            </button>

            {focusResult && (
              <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs md:text-sm whitespace-pre-line leading-relaxed">
                {focusResult}
              </div>
            )}
          </section>
        )}

        {/* اختبار عادات الدراسة */}
        {activeTest === "study" && (
          <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 md:p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-5 h-5 text-sky-600" />
              <h3 className="text-base md:text-lg font-bold text-sky-900">
                ثانيًا: اختبار عادات الدراسة
              </h3>
            </div>
            <p className="text-xs md:text-sm text-zinc-600 mb-2">
              حاول تجاوب بواقعية قدر الإمكان؛ الهدف ليس الحكم عليك، بل مساعدتك
              تكتشف أي العادات تحتاج تعديل.
            </p>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {studyQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-sky-100 bg-sky-50/40 p-3"
                >
                  <p className="text-sm md:text-base font-medium text-sky-900 mb-1">
                    {q.id}. {q.question}
                  </p>
                  <div className="space-y-1 text-xs md:text-sm">
                    {q.options.map((opt) => (
                      <label
                        key={opt}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={opt}
                          checked={studyAnswers[q.id] === opt}
                          onChange={() => handleStudyChange(q.id, opt)}
                          className="accent-sky-700"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={calculateStudy}
              className="mt-2 w-full md:w-auto px-6 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm md:text-base font-bold"
            >
              عرض تحليل عادات الدراسة
            </button>

            {studyResult && (
              <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs md:text-sm whitespace-pre-line leading-relaxed">
                {studyResult}
              </div>
            )}
          </section>
        )}

        <section className="text-[11px] text-zinc-500 border-t border-sky-100 pt-3 pb-6">
          ⚠️ هذه الاختبارات لمساعدتك على فهم نفسك وتنظيم دراستك، ولا تُعتبر
          تشخيصًا نفسيًا أو طبيًا. إذا شعرت بضغط أو حزن أو قلق شديد، تحدث مع
          أهلك، مرشد/ة المدرسة أو مختص/ة.
        </section>
      </main>
    </div>
  );
}
