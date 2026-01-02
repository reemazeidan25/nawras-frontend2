"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

type ScheduleRow = {
  time: string;
  subject: string;
  content: string;
  day: string;
};

type TaskRow = {
  id: string;
  text: string;
  done: boolean;
};

export default function SchedulePage() {
  // ---------- حالة الجدول ----------
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [scheduleByDate, setScheduleByDate] = useState<
    Record<string, ScheduleRow[]>
  >({});
  const [currentDate, setCurrentDate] = useState<string>("");

  // ---------- حالة الأهداف ----------
  const [tasks, setTasks] = useState<TaskRow[]>([]); // أهداف اليوم (حتى 3)
  const [weeklyGoal, setWeeklyGoal] = useState("");
  const [affirmation, setAffirmation] = useState("");
  const [gratitude, setGratitude] = useState("");

  // ---------- حالة المزاج ----------
  const [mood, setMood] = useState<"good" | "ok" | "bad" | "">("");
  const [moodMessage, setMoodMessage] = useState("");

  // ---------- سلسلة الالتزام ----------
  const [streak, setStreak] = useState(0);
  const [lastCheckIn, setLastCheckIn] = useState<string>("");

  // ---------- Toast (نوتيفيكيشن داخل الصفحة) ----------
  const [toast, setToast] = useState("");

  const [loaded, setLoaded] = useState(false);

  // دالة لعرض Toast
  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast("");
    }, 3000);
  };

  // تحميل من localStorage عند أول رندر
  useEffect(() => {
    try {
      const todayStr = new Date().toISOString().slice(0, 10);

      // تاريخ حالي محفوظ أو اليوم
      const storedCurrentDate =
        localStorage.getItem("nawras_schedule_current_date") || todayStr;
      setCurrentDate(storedCurrentDate);

      // جداول حسب التاريخ
      let loadedCalendar: Record<string, ScheduleRow[]> = {};
      const calRaw = localStorage.getItem("nawras_schedule_calendar");
      if (calRaw) {
        loadedCalendar = JSON.parse(calRaw);
      }

      // لو في نسخة قديمة بدون تقويم، انقلها لتاريخ اليوم
      const legacyRowsRaw = localStorage.getItem("nawras_schedule_rows");
      if (legacyRowsRaw && Object.keys(loadedCalendar).length === 0) {
        const legacyRows = JSON.parse(legacyRowsRaw) as ScheduleRow[];
        loadedCalendar[storedCurrentDate] = legacyRows;
      }

      setScheduleByDate(loadedCalendar);
      setRows(loadedCalendar[storedCurrentDate] || []);

      // أهداف اليوم
      const T = localStorage.getItem("nawras_schedule_tasks");
      if (T) setTasks(JSON.parse(T));

      // المزاج
      const M = localStorage.getItem("nawras_schedule_mood");
      if (M === "good" || M === "ok" || M === "bad") setMood(M);

      // الهدف الأسبوعي + الميتا
      const W = localStorage.getItem("nawras_goals_weekly");
      if (W) setWeeklyGoal(W);

      const G = localStorage.getItem("nawras_goals_meta");
      if (G) {
        const parsed = JSON.parse(G);
        if (typeof parsed.streak === "number") setStreak(parsed.streak);
        if (typeof parsed.lastCheckIn === "string")
          setLastCheckIn(parsed.lastCheckIn);
      }

      const A = localStorage.getItem("nawras_goals_affirmation");
      if (A) setAffirmation(A);

      const GR = localStorage.getItem("nawras_goals_gratitude");
      if (GR) setGratitude(GR);
    } catch {
      // لا شيء
    }
    setLoaded(true);
  }, []);

  // مزامنة rows مع التقويم (حسب التاريخ الحالي)
  useEffect(() => {
    if (!loaded || !currentDate) return;
    setScheduleByDate((prev) => ({
      ...prev,
      [currentDate]: rows,
    }));
  }, [rows, loaded, currentDate]);

  // حفظ التقويم في localStorage
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(
      "nawras_schedule_calendar",
      JSON.stringify(scheduleByDate)
    );
  }, [loaded, scheduleByDate]);

  // حفظ التاريخ الحالي
  useEffect(() => {
    if (!loaded || !currentDate) return;
    localStorage.setItem("nawras_schedule_current_date", currentDate);
  }, [loaded, currentDate]);

  // حفظ أهداف اليوم
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_schedule_tasks", JSON.stringify(tasks));
  }, [loaded, tasks]);

  // حفظ المزاج
  useEffect(() => {
    if (!loaded || !mood) return;
    localStorage.setItem("nawras_schedule_mood", mood);
  }, [loaded, mood]);

  // حفظ الهدف الأسبوعي
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_goals_weekly", weeklyGoal);
  }, [loaded, weeklyGoal]);

  // حفظ بيانات السلسلة
  useEffect(() => {
    if (!loaded) return;
    const meta = { streak, lastCheckIn };
    localStorage.setItem("nawras_goals_meta", JSON.stringify(meta));
  }, [loaded, streak, lastCheckIn]);

  // حفظ الجملة الإيجابية والامتنان
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_goals_affirmation", affirmation);
  }, [loaded, affirmation]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("nawras_goals_gratitude", gratitude);
  }, [loaded, gratitude]);

  // ---------- دوال الجدول ----------
  const addRow = () =>
    setRows((r) => [...r, { time: "", subject: "", content: "", day: "" }]);

  const updateRow = (i: number, key: keyof ScheduleRow, value: string) =>
    setRows((old) =>
      old.map((row, idx) => (idx === i ? { ...row, [key]: value } : row))
    );

  const removeRow = (i: number) =>
    setRows((old) => old.filter((_, idx) => idx !== i));

  const handleDateChange = (value: string) => {
    setCurrentDate(value);
    const existing = scheduleByDate[value];
    setRows(existing ? existing : []);
  };

  // ---------- دوال أهداف اليوم (حتى 3) ----------
  const addTask = () =>
    setTasks((t) => {
      if (t.length >= 3) return t;
      return [...t, { id: crypto.randomUUID(), text: "", done: false }];
    });

  const updateTaskText = (id: string, text: string) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, text } : t)));

  const toggleTask = (id: string) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const removeTask = (id: string) =>
    setTasks((ts) => ts.filter((t) => t.id !== id));

  // ---------- تسجيل إنجاز اليوم (Streak) ----------
  const handleCheckIn = () => {
    if (!loaded) return;
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    setStreak((prev) => {
      // نفس اليوم → لا نكرر الزيادة
      if (lastCheckIn === todayStr) {
        showToast("سجّلت إنجاز اليوم بالفعل ✅");
        return prev;
      }

      let newStreak = 1;
      if (lastCheckIn) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.toISOString().slice(0, 10);
        if (lastCheckIn === yStr) {
          newStreak = prev + 1;
        }
      }

      setLastCheckIn(todayStr);
      showToast("تم تسجيل إنجاز اليوم! استمر بالسلسلة 💪");
      return newStreak;
    });
  };

  // نجوم السلسلة
  const streakStars = Array.from({ length: Math.min(7, streak || 0) });

  // ---------- JSX ----------
  return (
    <div dir="rtl" className="min-h-screen bg-sky-50 text-sky-950">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-xs bg-sky-900 text-white text-sm md:text-base px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2">
          <span>🔔</span>
          <span>{toast}</span>
        </div>
      )}

      {/* شريط علوي */}
      <header className="sticky top-0 z-40 bg-white border-b border-sky-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <motion.div
            className="flex items-center gap-3 font-extrabold text-sky-950 text-xl md:text-2xl"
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
              <span className="absolute -top-3 -left-2 text-xl">🎓</span>
            </div>
            <span>نَوْرَس</span>
          </motion.div>

          <div className="ms-auto flex flex-wrap items-center gap-2">
            <Link
              href="/questions"
              className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-200"
            >
              <span>📝</span>
              <span>صفحة الأسئلة</span>
            </Link>

            <Link
              href="/study-tips"
              className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-200"
            >
              <span>📘</span>
              <span>طرق المذاكرة الصحيّة</span>
            </Link>

            <Link
              href="/profile"
              className="inline-flex items-center gap-1 bg-sky-100 text-sky-900 text-xs md:text-sm px-3 md:px-4 py-1.5 rounded-full shadow-sm hover:bg-sky-200"
            >
              <span>👤</span>
              <span>صفحتي الشخصية</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ترويسة */}
      <section className="bg-[#FFE0B3] border-b border-amber-300">
        <div className="max-w-6xl mx-auto px-4 py-8 md:py-10 flex flex-col md:flex-row items-center gap-8">
          <motion.div
            className="flex-1 flex justify-center"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div className="relative w-72 h-48 md:w-96 md:h-60 lg:w-[420px] lg:h-[260px] rounded-3xl overflow-hidden bg-white shadow-[0_10px_30px_rgba(15,23,42,0.18)]">
              <Image
                src="/SCH.png"
                alt="صورة للجدول الدراسي"
                fill
                className="object-cover"
                priority
              />
            </div>
          </motion.div>

          <motion.div
            className="flex-1 text-right space-y-4"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 bg-white/90 rounded-full px-4 py-1 text-xs md:text-sm text-sky-950 shadow-sm">
              <span>🗓️</span>
              <span>الجدول الدراسي</span>
            </div>

            <h1 className="leading-relaxed">
              <span className="block text-2xl md:text-3xl lg:text-4xl font-extrabold text-sky-950 mb-1">
                نظّم جدولك مع نَوْرَس
              </span>
              <span className="block text-lg md:text-2xl text-sky-800">
                خلّي مواعيد حصصك ومذاكرتك واضحة قدّامك طول اليوم.
              </span>
            </h1>

            <p className="text-sm md:text-base text-sky-900/85 max-w-xl leading-relaxed">
              استخدم هذا الجدول لتوزّع وقتك بين الحصص، المذاكرة، والراحة.
              عدّل الخلايا براحتك، وأضف أسطر جديدة حسب حاجتك. وكل جدول ينحفظ
              تلقائيًا حسب التاريخ.
            </p>
          </motion.div>
        </div>
      </section>

      {/* المحتوى */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* جدول الحصص + الكاليندر */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg md:text-xl font-bold text-sky-950">
              جدول اليوم / الأسبوع
            </h2>
            <button
              type="button"
              onClick={addRow}
              className="text-xs md:text-sm bg-sky-700 hover:bg-sky-800 text-white px-4 py-2 rounded-full"
            >
              + إضافة سطر
            </button>
          </div>

          {/* اختيار التاريخ + حفظ */}
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <div className="flex items-center gap-2 text-xs md:text-sm">
              <span className="font-semibold text-sky-950">
                تاريخ هذا الجدول:
              </span>
              <input
                type="date"
                value={currentDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="text-xs md:text-sm border border-sky-200 rounded-xl px-2 py-1 bg-white outline-none focus:border-sky-500"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                showToast(
                  `تم حفظ جدولك ليوم ${
                    currentDate || "اليوم"
                  } في تقويم نَوْرَس ✅`
                )
              }
              className="text-[11px] md:text-xs bg-sky-900 hover:bg-sky-950 text-white px-3 py-1.5 rounded-full"
            >
              💾 حفظ جدول اليوم
            </button>
          </div>

          {/* تواريخ الجداول المحفوظة */}
          {Object.keys(scheduleByDate).length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] md:text-xs text-sky-800/85">
              <span className="font-semibold text-sky-950">
                جداول محفوظة:
              </span>
              {Object.keys(scheduleByDate)
                .sort()
                .map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => handleDateChange(date)}
                    className={`px-2.5 py-1 rounded-full border transition ${
                      date === currentDate
                        ? "bg-sky-700 text-white border-sky-800"
                        : "bg-white text-sky-900 border-sky-200 hover:bg-sky-50"
                    }`}
                  >
                    {date}
                  </button>
                ))}
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-sky-100 mt-3">
            <table className="w-full text-sm text-right border-collapse">
              <thead>
                <tr className="bg-sky-900 text-white">
                  <th className="px-3 py-2 border border-sky-800">الوقت</th>
                  <th className="px-3 py-2 border border-sky-800">المادة</th>
                  <th className="px-3 py-2 border border-sky-800">
                    المحتوى / الواجب
                  </th>
                  <th className="px-3 py-2 border border-sky-800">اليوم</th>
                  <th className="px-3 py-2 border border-sky-800">حذف</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr className="bg-white">
                    <td
                      colSpan={5}
                      className="px-3 py-4 text-center text-xs text-sky-800/70"
                    >
                      لا يوجد أسطر بعد — ابدئي بإضافة أول سطر لجدول هذا اليوم ✨
                    </td>
                  </tr>
                )}

                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-white" : "bg-sky-50/80"}
                  >
                    <td className="px-2 py-2 border border-sky-100">
                      <input
                        value={row.time}
                        onChange={(e) => updateRow(i, "time", e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-sm"
                        placeholder="مثال: 9:00 - 10:00"
                      />
                    </td>
                    <td className="px-2 py-2 border border-sky-100">
                      <input
                        value={row.subject}
                        onChange={(e) =>
                          updateRow(i, "subject", e.target.value)
                        }
                        className="w-full bg-transparent border-none outline-none text-sm"
                        placeholder="مثال: رياضيات"
                      />
                    </td>
                    <td className="px-2 py-2 border border-sky-100">
                      <input
                        value={row.content}
                        onChange={(e) =>
                          updateRow(i, "content", e.target.value)
                        }
                        className="w-full bg-transparent border-none outline-none text-sm"
                        placeholder="موضوع الدرس / واجب اليوم"
                      />
                    </td>
                    <td className="px-2 py-2 border border-sky-100">
                      <input
                        value={row.day}
                        onChange={(e) => updateRow(i, "day", e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-sm"
                        placeholder="مثال: الأحد"
                      />
                    </td>
                    <td className="px-2 py-2 border border-sky-100 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        className="text-xs text-red-600 hover:text-red-800"
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* مدى رضاك عن إنجازك لليوم */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
          <h2 className="text-lg font-bold text-sky-950 mb-1">
            مدى رضاك عن إنجازك اليوم؟
          </h2>
          <p className="text-xs md:text-sm text-sky-800/85">
            بعد ما تكمّلي يومك، قيّمي نفسك بصراحة. هذا التقييم يساعدك تتطوري مع
            الوقت.
          </p>

          <div className="flex flex-wrap gap-4 mt-2">
            {/* ممتاز */}
            <button
              type="button"
              onClick={() => {
                setMood("good");
                setMoodMessage("أحسنت! أنجزت أغلب أهدافك اليوم 👏🔥");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm transition ${
                mood === "good"
                  ? "bg-green-50 border-green-400 text-green-700"
                  : "bg-white border-sky-100 text-sky-900 hover:bg-sky-50"
              }`}
            >
              <span className="text-xl">😄</span>
              <span>أنجزت أغلب أهدافي</span>
            </button>

            {/* متوسط */}
            <button
              type="button"
              onClick={() => {
                setMood("ok");
                setMoodMessage("تمام! جزء منك راضي… وبكرة تقدري تكوني أقوى 😊");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm transition ${
                mood === "ok"
                  ? "bg-yellow-50 border-yellow-400 text-yellow-700"
                  : "bg-white border-sky-100 text-sky-900 hover:bg-sky-50"
              }`}
            >
              <span className="text-xl">🙂</span>
              <span>جزء مني راضي… أقدر أتحسّن</span>
            </button>

            {/* ضعيف */}
            <button
              type="button"
              onClick={() => {
                setMood("bad");
                setMoodMessage("ولا يهمّك… يوم جديد يعني فرصة جديدة 💛");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm transition ${
                mood === "bad"
                  ? "bg-red-50 border-red-400 text-red-700"
                  : "bg-white border-sky-100 text-sky-900 hover:bg-sky-50"
              }`}
            >
              <span className="text-xl">😔</span>
              <span>ما التزمت زي ما كنت ناوية</span>
            </button>
          </div>

          {moodMessage && (
            <div className="mt-4 text-center text-lg md:text-xl font-bold text-sky-950 bg-sky-50 px-4 py-3 rounded-2xl shadow-sm">
              {moodMessage}
            </div>
          )}
        </section>

        {/* لوحة الأهداف */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="text-lg md:text-xl font-bold text-sky-950 flex items-center gap-2">
              <span>🎯</span>
              <span>لوحة الأهداف (Goals Tracker)</span>
            </h2>
            <button
              type="button"
              onClick={() =>
                showToast(
                  "تم حفظ أهدافك. نَوْرَس رح يذكّرك فيها كل مرة تفتحي الصفحة ✨"
                )
              }
              className="text-[11px] md:text-xs bg-sky-900 hover:bg-sky-950 text-white px-3 py-1.5 rounded-full"
            >
              💾 حفظ الأهداف والتذكير
            </button>
          </div>

          <p className="text-xs md:text-sm text-sky-800/85 mb-3">
            حدّدي حتى ٣ أهداف صغيرة لليوم + هدف أسبوعي أكبر، واكتبي جملة
            إيجابية وشيء أنتِ ممتنّة له اليوم. مع كل يوم تسجّلي حضورك بدون ما
            تقطعي السلسلة… تكسبِي نجوم 🌟
          </p>

          {(weeklyGoal || tasks.some((t) => t.text.trim())) && (
            <div className="bg-sky-50 border border-sky-100 rounded-2xl px-3 py-2 text-xs md:text-sm text-sky-950 flex items-center gap-2 mb-3">
              <span>🔔</span>
              <span>
                تذكير سريع:{" "}
                {weeklyGoal
                  ? `هدفك الأسبوعي: ${weeklyGoal}`
                  : "لا تنسي تكتبي هدفك الأسبوعي لهذا الأسبوع 💡"}
              </span>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            {/* أهداف اليوم */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm md:text-base font-semibold text-sky-950">
                  أهداف اليوم (حتى 3 أهداف)
                </h3>
                <button
                  type="button"
                  onClick={addTask}
                  className="text-[11px] md:text-xs bg-sky-700 hover:bg-sky-800 text-white px-3 py-1.5 rounded-full"
                >
                  + إضافة هدف
                </button>
              </div>

              <div className="space-y-2">
                {tasks.length === 0 && (
                  <div className="text-xs text-sky-800/75">
                    اكتبي 3 أهداف صغيرة لليوم — مثال: حل 20 سؤال رياضيات،
                    مراجعة درس الفيزياء، قراءة جزء من كتاب… 🌟
                  </div>
                )}

                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 border border-sky-100 rounded-2xl px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs ${
                        t.done
                          ? "bg-sky-600 border-sky-700 text-white"
                          : "bg-white border-sky-300"
                      }`}
                    >
                      {t.done ? "✔" : ""}
                    </button>
                    <input
                      value={t.text}
                      onChange={(e) => updateTaskText(t.id, e.target.value)}
                      className="flex-1 bg-transparent border-none outline-none text-sm"
                      placeholder="اكتبي الهدف هنا…"
                    />
                    <button
                      type="button"
                      onClick={() => removeTask(t.id)}
                      className="text-[11px] text-red-600 hover:text-red-800"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* الهدف الأسبوعي + الجملة الإيجابية + السلسلة */}
            <div className="space-y-3">
              {/* الهدف الأسبوعي */}
              <div className="bg-sky-50 rounded-2xl border border-sky-100 p-3 space-y-2">
                <h3 className="text-sm md:text-base font-semibold text-sky-950">
                  الهدف الأسبوعي الأكبر
                </h3>
                <p className="text-[11px] md:text-xs text-sky-800/80">
                  مثال: إنهاء وحدة التكامل، أو حل نموذج كامل لمادة معيّنة…
                </p>
                <textarea
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(e.target.value)}
                  rows={3}
                  className="w-full text-sm bg-white border border-sky-200 rounded-xl px-2 py-1.5 outline-none focus:border-sky-500"
                  placeholder="اكتبي هدفك الأسبوعي هنا…"
                />
              </div>

              {/* جملة إيجابية + الامتنان */}
              <div className="bg-white rounded-2xl border border-sky-100 p-3 space-y-2">
                <h3 className="text-sm md:text-base font-semibold text-sky-950">
                  جملة إيجابية وامتنان اليوم
                </h3>
                <div className="space-y-1.5">
                  <label className="text-[11px] md:text-xs text-sky-800/80">
                    جملة إيجابية لنفسك:
                  </label>
                  <textarea
                    value={affirmation}
                    onChange={(e) => setAffirmation(e.target.value)}
                    rows={2}
                    className="w-full text-sm bg-sky-50 border border-sky-200 rounded-xl px-2 py-1.5 outline-none focus:border-sky-500"
                    placeholder='مثال: "أنا أستطيع أحقق أهدافي خطوة خطوة."'
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] md:text-xs text-sky-800/80">
                    اليوم ممتنّة لـ:
                  </label>
                  <textarea
                    value={gratitude}
                    onChange={(e) => setGratitude(e.target.value)}
                    rows={2}
                    className="w-full text-sm bg-sky-50 border border-sky-200 rounded-xl px-2 py-1.5 outline-none focus:border-sky-500"
                    placeholder="اكتبي شيئًا واحدًا على الأقل أنتِ ممتنّة له اليوم…"
                  />
                </div>
              </div>

              {/* سلسلة الالتزام */}
              <div className="bg-[#FFF7E6] rounded-2xl border border-amber-200 p-3 space-y-2 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm md:text-base font-semibold text-sky-950">
                      سلسلة الالتزام (Streak)
                    </h3>
                    <p className="text-[11px] md:text-xs text-sky-800/80">
                      كل يوم تسجّلي حضورك بدون ما تقطعي السلسلة… تكسبِي نجوم 🌟
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-amber-700 font-semibold">
                      {streak > 0
                        ? `سلسلتك الحالية: ${streak} يوم`
                        : "ابدئي اليوم بأول يوم التزام 💪"}
                    </div>
                    <div className="text-lg">
                      {streakStars.length > 0
                        ? streakStars.map((_, i) => <span key={i}>⭐</span>)
                        : "⭐"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckIn}
                  className="w-full mt-1 text-xs md:text-sm bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-full font-semibold"
                >
                  ✅ تأكيد إنجاز اليوم
                </button>

                {lastCheckIn && (
                  <div className="text-[10px] md:text-[11px] text-amber-800 mt-1 text-center">
                    آخر تأكيد: {lastCheckIn}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
