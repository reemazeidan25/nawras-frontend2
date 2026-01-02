"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Landing() {
  const router = useRouter();

  // مدة شاشة الترحيب
  const T_GREETING = 2600;

  const [time, setTime] = useState(0);

  // مؤقّت الترحيب
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setTime(Date.now() - t0), 100);
    return () => clearInterval(id);
  }, []);

  const showGreeting = time < T_GREETING;
  const showContent  = time >= T_GREETING;

  // أنيميشن القائمة
  const listVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { delayChildren: 0.4, staggerChildren: 0.7 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div dir="rtl" className="min-h-screen bg-white text-zinc-900 flex items-center">
      <main className="w-full max-w-6xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {/* شاشة الترحيب */}
          {showGreeting && (
            <motion.div
              key="hello"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                layoutId="nawras-hero"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
                className="w-[440px] h-[440px] max-w-full flex items-center justify-center"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Image
                    src="/landing-hero.png"
                    alt="Nawras"
                    width={440}
                    height={440}
                    className="object-contain"
                    priority
                  />
                </motion.div>
              </motion.div>

              <motion.h1
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.55 }}
                className="text-3xl md:text-4xl font-extrabold mt-2"
              >
                مرحبًا، أنا <span className="text-sky-600">نَوْرَس</span>
              </motion.h1>
            </motion.div>
          )}

          {/* المحتوى الأساسي */}
          {showContent && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.6 }}
              className="grid md:grid-cols-2 gap-10 items-center"
            >
              {/* النص – يسار */}
              <div className="order-2 md:order-1">
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-3xl md:text-4xl font-extrabold mb-5"
                >
                  مَن هو <span className="text-sky-600">نَوْرَس</span>؟
                </motion.h2>

                <motion.h3
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="text-2xl md:text-3xl font-bold mb-6"
                >
                  أنا <span className="text-sky-600">مساعدك الذكي</span>
                </motion.h3>

                <motion.ul
                  variants={listVariants}
                  initial="hidden"
                  animate="show"
                  className="text-sky-800 text-lg md:text-xl space-y-4 leading-9"
                >
                  <motion.li variants={item}>• صُمِّمتُ لأكون صديقك في رحلة التوجيهي.</motion.li>
                  <motion.li variants={item}>• أشرح نظام التوجيهي الجديد ومتطلباته ببساطة.</motion.li>
                  <motion.li variants={item}>• أساعدك تكتشف ميولك وتختار تخصصك بثقة.</motion.li>
                  <motion.li variants={item}>• واجهة لطيفة وسهلة + ذكاء يفهمك بسرعة.</motion.li>
                </motion.ul>

                {/* الأزرار */}
<div className="mt-7 flex items-center gap-4">

  {/* زر سجّل الآن (أساسي + نابض) */}
  <motion.button
  onClick={() => router.push("/start")}
  animate={{ scale: [1, 1.06, 1] }}
  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
  className="bg-sky-600 hover:bg-sky-700 text-white px-8 py-3 rounded-xl font-semibold"
>
  سجّل الآن
</motion.button>

<Link href="/login" className="text-sky-700 hover:underline px-3 py-2">
  أدخل الآن →
</Link>

</div>

              </div>

              {/* الصورة – يمين */}
              <div className="order-1 md:order-2">
                <div className="w-full flex justify-center">
                  <motion.div
                    layoutId="nawras-hero"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  >
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Image
                        src="/landing-hero.png"
                        alt="Nawras"
                        width={520}
                        height={520}
                        className="object-contain"
                        priority
                      />
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
