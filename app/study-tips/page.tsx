"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  BookOpen,
  Clock,
  Coffee,
  Brain,
  Moon,
  Sparkles,
  CheckSquare,
  ListChecks,
} from "lucide-react";

export default function StudyTipsPage() {
  const cards = [
    {
      icon: Clock,
      title: "قسّم وقتك بذكاء",
      desc: "استخدم جلسات 30–40 دقيقة دراسة، يتبعها استراحة 5–10 دقائق للحركة أو شرب الماء.",
    },
    {
      icon: Brain,
      title: "ابدأ بالمادة الأصعب",
      desc: "في بداية اليوم يكون تركيزك أعلى؛ ابدأ بالمادة الثقيلة ثم انتقل للأسهل.",
    },
    {
      icon: BookOpen,
      title: "لخّص بدل أن تحفظ فقط",
      desc: "اكتب ملخصات صغيرة، خرائط ذهنية، أو أسئلة وأجوبة؛ هذا يساعد الدماغ على التثبيت.",
    },
    {
      icon: Coffee,
      title: "طاقة بدون مبالغة",
      desc: "اشرب ماء بشكل كافٍ، وتناول وجبات خفيفة صحية؛ تجنّب الإفراط في الكافيين.",
    },
    {
      icon: Sparkles,
      title: "بيئة مرتّبة ومريحة",
      desc: "رتّب مكتبك، أبعد المشتّتات (الهاتف، الإشعارات)، وجهّز كل ما تحتاجه قبل البدء.",
    },
    {
      icon: ListChecks,
      title: "خطة يوم واحد فقط",
      desc: "اكتب 3–5 مهام دراسية لليوم فقط، وركّز على إنهائها بدل قائمة طويلة مرهقة.",
    },
    {
      icon: CheckSquare,
      title: "راجِع على فترات",
      desc: "كرّر مراجعة الدروس خلال الأسبوع، ولا تؤجل كل شيء لليلة الامتحان.",
    },
    {
      icon: Moon,
      title: "نوم جيّد = تركيز أفضل",
      desc: "حاول تنام 7–8 ساعات ليلًا؛ الدماغ يثبّت المعلومات أثناء النوم العميق.",
    },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-sky-50 text-sky-950">
      {/* هيدر مع شعار نورس المتحرّك */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-sky-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <motion.div
            className="flex items-center gap-3 font-extrabold text-sky-900 text-xl"
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative">
              <Image
                src="/landing-hero.png"
                alt="شعار نورس"
                width={44}
                height={44}
                className="rounded-full shadow-md bg-white"
              />
              <span className="absolute -top-3 -left-2 text-xl">🎓</span>
            </div>
            <span>نَوْرَس</span>
          </motion.div>

          <div className="ms-auto flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="text-xs md:text-sm px-4 py-1.5 rounded-full bg-sky-900 text-white hover:bg-sky-800"
            >
              رجوع إلى الملف الشخصي
            </Link>
            <Link
              href="/questions"
              className="text-xs md:text-sm px-4 py-1.5 rounded-full bg-white text-sky-900 border border-sky-200 hover:bg-sky-50"
            >
              ← صفحة الأسئلة
            </Link>
          </div>
        </div>
      </header>

      {/* هيرو صغير */}
      <section className="bg-gradient-to-r from-sky-900 via-sky-800 to-sky-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-4 text-center md:text-right">
          <motion.h1
            className="text-2xl md:text-3xl font-extrabold"
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            طرق المذاكرة الصحيّة مع نَوْرَس
          </motion.h1>
          <p className="text-sm md:text-base text-sky-100 max-w-2xl mx-auto md:mx-0 leading-relaxed">
            هذه الصفحة دليلك السريع لتجعل مذاكرتك أخفّ، أوضح، وأكثر توازنًا مع
            صحتك ونفسيتك. اختر ما يناسبك وطبّقه بهدوء خطوة خطوة.
          </p>
        </div>
      </section>

      {/* كروت النصائح */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-5">
          {cards.map((card, idx) => (
            <motion.article
              key={card.title}
              className="bg-white rounded-2xl border border-sky-100 shadow-sm p-4 flex gap-4"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="mt-1">
                <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center">
                  <card.icon className="w-5 h-5 text-sky-800" />
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-base md:text-lg font-bold text-sky-900">
                  {card.title}
                </h2>
                <p className="text-sm md:text-base text-sky-800 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-8 bg-sky-900 text-white rounded-2xl p-4 md:p-5 text-sm md:text-base leading-relaxed">
          <p>
            تذكّر: المهم هو الاستمرارية، ليس الكمال. حتى لو طبّقت نقطة واحدة من
            هذه النقاط اليوم، فأنت تتحرّك باتجاه حلمك. 💙
          </p>
        </div>
      </main>
    </div>
  );
}
