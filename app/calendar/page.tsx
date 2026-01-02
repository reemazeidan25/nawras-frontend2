"use client";

import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarRange,
  Clock,
  AlarmClock,
  StickyNote,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";

type NotesMap = Record<string, string>; // "YYYY-MM-DD" -> text

const monthNames = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const weekdayNames = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

function dateKey(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export default function CalendarPage() {
  // نبدأ من شهر 11 / 2025
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(10); // 10 => نوفمبر (0-based)
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const [notes, setNotes] = useState<NotesMap>({});
  const [noteDraft, setNoteDraft] = useState("");

  // منبّه / عدّاد تنازلي
  const [timerMinutes, setTimerMinutes] = useState<string>("25");
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);

  // عدّاد تصاعدي (ستوب ووتش)
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  // ref لقسم المنبّه
  const timerSectionRef = useRef<HTMLDivElement | null>(null);

  // تحميل الملاحظات من localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("nawras_calendar_notes");
      if (raw) {
        setNotes(JSON.parse(raw));
      }
    } catch {
      /* ignore */
    }
  }, []);

  // حفظ الملاحظات
  useEffect(() => {
    try {
      localStorage.setItem("nawras_calendar_notes", JSON.stringify(notes));
    } catch {
      /* ignore */
    }
  }, [notes]);

  // اختيار تاريخ افتراضي
  useEffect(() => {
    if (!selectedDateKey) {
      setSelectedDateKey(dateKey(year, month + 1, 1));
    }
  }, [year, month, selectedDateKey]);

  // تحديث مسودة الملاحظة عند تغيير التاريخ
  useEffect(() => {
    if (!selectedDateKey) return;
    setNoteDraft(notes[selectedDateKey] ?? "");
  }, [selectedDateKey, notes]);

  // شبكة أيام الشهر
  const daysMatrix = useMemo(() => {
    const first = new Date(year, month, 1);
    const firstWeekday = first.getDay(); // 0 = الأحد
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month]);

  const goPrevMonth = () => {
    setTimerDone(false);
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    setTimerDone(false);
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  // عدّاد تنازلي
  useEffect(() => {
    if (!timerRunning) return;
    if (timerRemaining <= 0) {
      setTimerRunning(false);
      setTimerDone(true);
      return;
    }
    const id = setInterval(() => {
      setTimerRemaining((t) => t - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerRemaining]);

  const startTimer = () => {
    const minutes = parseInt(timerMinutes || "0", 10);
    if (!minutes || minutes <= 0) return;
    setTimerRemaining(minutes * 60);
    setTimerDone(false);
    setTimerRunning(true);
  };

  const toggleTimer = () => {
    if (timerRemaining <= 0) {
      startTimer();
    } else {
      setTimerRunning((r) => !r);
    }
  };

  const resetTimer = () => {
    setTimerRemaining(0);
    setTimerRunning(false);
    setTimerDone(false);
  };

  const timerLabel = useMemo(() => {
    const m = Math.floor(timerRemaining / 60);
    const s = timerRemaining % 60;
    return `${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  }, [timerRemaining]);

  // ستوب ووتش
  useEffect(() => {
    if (!stopwatchRunning) return;
    const id = setInterval(() => {
      setStopwatchSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [stopwatchRunning]);

  const stopwatchLabel = useMemo(() => {
    const m = Math.floor(stopwatchSeconds / 60);
    const s = stopwatchSeconds % 60;
    return `${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  }, [stopwatchSeconds]);

  const saveNote = () => {
    if (!selectedDateKey) return;
    setNotes((ns) => ({
      ...ns,
      [selectedDateKey]: noteDraft.trim(),
    }));
  };

  const scrollToTimer = () => {
    timerSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-sky-50 via-emerald-50 to-violet-50 text-sky-950"
    >
      {/* هيدر */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-sky-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-sky-700" />
            <h1 className="text-xl md:text-2xl font-bold text-sky-900">
              التقويم الدراسي والمنبّه مع نَوْرَس
            </h1>
          </div>
          <Link
            href="/questions"
            className="text-xs md:text-sm px-3 py-1.5 rounded-full bg-sky-600 text-white hover:bg-sky-700 flex items-center gap-1"
          >
            <span>🔙</span>
            <span>رجوع لصفحة الأسئلة</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* التقويم + الملاحظات */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarRange className="w-6 h-6 text-sky-700" />
              <h2 className="text-lg md:text-xl font-bold text-sky-900">
                تقويمك من نوفمبر ٢٠٢٥ وما بعده
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <button
                type="button"
                onClick={goPrevMonth}
                className="rounded-full bg-sky-100 hover:bg-sky-200 text-sky-800 p-1.5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="px-3 py-1 rounded-full bg-sky-50 border border-sky-100 text-sky-900 font-semibold">
                {monthNames[month]} {year}
              </div>
              <button
                type="button"
                onClick={goNextMonth}
                className="rounded-full bg-sky-100 hover:bg-sky-200 text-sky-800 p-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* شريط تنبيه عريض فوق التقويم */}
          <motion.button
            type="button"
            onClick={scrollToTimer}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-sky-100 text-sky-900 text-xs md:text-sm border border-sky-200 hover:bg-sky-200 shadow-sm mt-2 mb-3"
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <span>👇</span>
            <span>
              منبّه جلسات التركيز والعدّاد الزمني موجودان في أسفل الصفحة — اضغط
              هنا للانتقال مباشرة
            </span>
          </motion.button>

          <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 mt-1">
            {/* التقويم */}
            <div>
              <div className="grid grid-cols-7 gap-1 text-xs md:text-sm mb-2">
                {weekdayNames.map((w) => (
                  <div
                    key={w}
                    className="text-center font-semibold text-sky-800 bg-sky-50 rounded-xl px-1 py-1.5"
                  >
                    {w}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-sm">
                {daysMatrix.map((d, idx) => {
                  if (d === null) return <div key={idx} />;

                  const key = dateKey(year, month + 1, d);
                  const isSelected = key === selectedDateKey;
                  const hasNote = !!notes[key];

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDateKey(key)}
                      className={`aspect-square rounded-2xl flex flex-col items-center justify-center border text-sm transition ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-700 shadow-md"
                          : "bg-white hover:bg-sky-50 text-sky-900 border-sky-100"
                      }`}
                    >
                      <span className="text-base font-semibold">{d}</span>
                      {hasNote && (
                        <span className="text-[10px] mt-0.5 text-emerald-600 flex items-center gap-0.5">
                          <StickyNote className="w-3 h-3" />
                          ملاحظة
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ملاحظات اليوم */}
            <div className="bg-sky-50/80 border border-sky-100 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1">
                <StickyNote className="w-5 h-5 text-sky-700" />
                <h3 className="text-base md:text-lg font-semibold text-sky-900">
                  ملاحظات اليوم
                </h3>
              </div>

              <p className="text-xs md:text-sm text-sky-800/80 mb-1">
                اكتب هنا واجباتك، امتحاناتك، أو أي ملاحظة مهمّة لهذا اليوم.
                الملاحظات تُحفَظ على هذا الجهاز فقط.
              </p>

              <div className="text-xs md:text-sm text-sky-900/80 bg-white border border-sky-100 rounded-xl px-3 py-1.5 inline-flex w-fit gap-1 items-center">
                <span>📅</span>
                <span>
                  {selectedDateKey
                    ? selectedDateKey.replace(/-/g, " / ")
                    : "اختر يومًا من التقويم"}
                </span>
              </div>

              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={7}
                className="w-full mt-1 text-sm md:text-base bg-white border border-sky-200 rounded-2xl px-3 py-2.5 outline-none focus:border-sky-400 shadow-sm"
                placeholder="مثال: امتحان فيزياء – مراجعة الوحدة الثانية، أو: كتابة تقرير مختبر…"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                <button
                  type="button"
                  onClick={saveNote}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-600 text-white text-sm md:text-base hover:bg-sky-700 shadow-sm"
                >
                  <StickyNote className="w-4 h-4" />
                  <span>حفظ الملاحظة لليوم</span>
                </button>
                {noteDraft.trim().length > 0 && (
                  <span className="text-[11px] md:text-xs text-sky-700">
                    ✅ لا تنسَ الضغط على زر الحفظ بعد التعديل.
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* قسم المنبّه والعدّاد */}
        <section
          ref={timerSectionRef}
          className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-5"
        >
          <div className="flex items-center gap-2 mb-1">
            <AlarmClock className="w-6 h-6 text-rose-500" />
            <h2 className="text-lg md:text-xl font-bold text-sky-900">
              منبّه جلسات التركيز والعدّاد الزمني
            </h2>
          </div>
          <p className="text-sm md:text-base text-sky-800/80">
            استخدم هذه المنطقة لتقسيم جلسات مذاكرتك: منبّه تنازلي (مثل
            البومودورو)، وعدّاد تصاعدي لمتابعة الوقت الذي قضيتَه في الدراسة.
          </p>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* عدّاد تصاعدي */}
            <div className="bg-emerald-50/80 border border-emerald-100 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base md:text-lg font-semibold text-emerald-900">
                    عدّاد تصاعدي (ستوب ووتش)
                  </h3>
                </div>
                <div className="text-xs md:text-sm text-emerald-800 bg-white/70 border border-emerald-100 rounded-full px-3 py-1">
                  ممتاز لقياس مجموع وقت الدراسة خلال اليوم
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 mt-2">
                <div className="text-4xl md:text-5xl font-mono font-bold text-emerald-900 tracking-widest bg-white rounded-3xl px-6 py-3 border border-emerald-200 shadow-sm">
                  {stopwatchLabel}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStopwatchRunning((r) => !r)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-sm md:text-base hover:bg-emerald-700 shadow-sm"
                  >
                    {stopwatchRunning ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>إيقاف مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>
                          {stopwatchSeconds > 0 ? "استئناف" : "ابدأ العدّ"}
                        </span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStopwatchRunning(false);
                      setStopwatchSeconds(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white text-emerald-700 border border-emerald-200 text-xs md:text-sm hover:bg-emerald-50"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>تصفير العدّاد</span>
                  </button>
                </div>
              </div>
            </div>

            {/* منبّه (عدّاد تنازلي) */}
            <div className="bg-rose-50/80 border border-rose-100 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-rose-600" />
                  <h3 className="text-base md:text-lg font-semibold text-rose-900">
                    عدّاد تنازلي لجلسة تركيز
                  </h3>
                </div>
                <div className="text-xs md:text-sm text-rose-800 bg-white/70 border border-rose-100 rounded-full px-3 py-1">
                  مثال: ٢٥ دقيقة تركيز + استراحة ٥ دقائق
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1 text-sm md:text-base text-rose-900">
                  <span>المدة (بالدقائق):</span>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={timerMinutes}
                    onChange={(e) => setTimerMinutes(e.target.value)}
                    className="w-20 rounded-xl border border-rose-200 bg-white px-2 py-1 text-center text-sm outline-none focus:border-rose-400"
                  />
                </label>
                <div className="flex flex-wrap gap-2 text-xs md:text-sm">
                  {[15, 25, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTimerMinutes(String(m))}
                      className="px-2.5 py-1 rounded-full bg-white border border-rose-200 text-rose-800 hover:bg-rose-100"
                    >
                      {m} دقيقة
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 mt-2">
                <div className="text-4xl md:text-5xl font-mono font-bold text-rose-900 tracking-widest bg-white rounded-3xl px-6 py-3 border border-rose-200 shadow-sm">
                  {timerLabel}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTimer}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600 text-white text-sm md:text-base hover:bg-rose-700 shadow-sm"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>إيقاف مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>
                          {timerRemaining > 0 ? "استئناف" : "ابدأ الجلسة"}
                        </span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetTimer}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white text-rose-700 border border-rose-200 text-xs md:text-sm hover:bg-rose-50"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>إعادة التعيين</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <p className="text-xs md:text-sm text-sky-800/80 text-center mt-2">
          استخدم التقويم لتخطّط شهورك، والمنبّه لتنظيم جلسات التركيز…
          ونَوْرَس يشجّعك في كل خطوة 🐦✨
        </p>
      </main>

      {/* نافذة انتهاء المؤقّت */}
      <AnimatePresence>
        {timerDone && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="w-[min(420px,90%)] bg-white rounded-3xl border border-rose-200 shadow-2xl p-6 text-center space-y-3"
            >
              <div className="text-4xl mb-2">⏰</div>
              <h3 className="text-xl md:text-2xl font-bold text-rose-700 mb-1">
                أحسنت! انتهى وقت الجلسة 👏
              </h3>
              <p className="text-sm md:text-base text-sky-800/90 leading-relaxed">
                خُذ استراحة قصيرة (٥–١٠ دقائق)، اشرب ماء، تمشَّ قليلاً… ثم ارجع
                لجلسة جديدة لو حاب تكمل.
              </p>
              <button
                type="button"
                onClick={() => setTimerDone(false)}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600 text-white text-sm md:text-base hover:bg-rose-700 shadow-sm"
              >
                <span>👌 تمام، شكرًا نَوْرَس</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
