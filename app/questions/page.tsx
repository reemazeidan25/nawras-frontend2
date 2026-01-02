"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  GraduationCap,
  FileCheck,
  School,
  UserCircle,
  Mail,
  Brain,
} from "lucide-react";

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  ts: number;
};

// ✅ نخزن فقط session_id (وليس الرسائل)
const SESSION_ID_KEY = "nawras_session_id";

const BACKEND_URL = "http://127.0.0.1:8000";

// شعار "نَوْرَس"
function NawrasLogoLeft() {
  return (
    <div className="w-full flex justify-start pl-2">
      <div className="relative inline-block select-none">
        <motion.svg
          initial={{ rotate: -8, y: 0 }}
          animate={{ rotate: [-8, -4, -8], y: [0, -2, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -top-5 -left-2 w-9 h-9 md:w-11 md:h-11"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden
        >
          <path d="M6 24L32 12l26 12-26 12L6 24Z" fill="#0f172a" />
          <path
            d="M14 30c0 5 8 9 18 9s18-4 18-9"
            stroke="#0f172a"
            strokeWidth="3"
          />
          <circle cx="52" cy="34" r="3" fill="#f59e0b" />
          <path d="M52 20v17" stroke="#f59e0b" strokeWidth="3" />
        </motion.svg>
        <div className="relative">
          <span className="text-3xl md:text-5xl font-extrabold tracking-wide text-sky-700">
            نَوْرَس
          </span>
          <motion.span
            className="absolute -top-3 -right-6 text-yellow-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            ✨
          </motion.span>
        </div>
      </div>
    </div>
  );
}

// 🔹 كروت العمود + روابط
const mainCards = [
  {
    icon: Calendar,
    label: "اختبارات نورس التحليلية",
    gradient: "from-blue-400 to-cyan-400",
    href: "/assessments",
  },
  {
    icon: FileCheck,
    label: "الجدول الدراسي",
    gradient: "from-purple-400 to-pink-400",
    href: "/schedule",
  },
  {
    icon: School,
    label: "طرق المذاكرة الصحيّة",
    gradient: "from-green-400 to-emerald-400",
    href: "/study-tips",
  },
  {
    icon: Brain,
    label: "طوِّر نفسك مع نَوْرَس",
    gradient: "from-orange-400 to-yellow-400",
    href: "/self-growth",
  },
  {
    icon: GraduationCap,
    label: "اكتشف تخصصك مع نَوْرَس",
    gradient: "from-red-400 to-pink-400",
    href: "/discover-major",
  },
  {
    icon: UserCircle,
    label: "صفحتي الشخصيّة",
    gradient: "from-indigo-400 to-purple-400",
    href: "/profile",
  },
];

export default function QuestionsPage() {
  const [userName, setUserName] = useState("مستخدم");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  // ✅ الجلسة الحالية
  const [sessionId, setSessionId] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [historyMsgs, setHistoryMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [openHistory, setOpenHistory] = useState(true);

  // 🔹 نخلي الصفحة دائمًا بوضع فاتح، بس نستخدم المتغيّر للستايلات الموجودة
  const [darkMode] = useState(false);

  // رسائل تشجيعية
  const cheers = [
    "📚 شد حيلك… النتيجة بتفرّح!",
    "🌟 أنت بطل — كمل خطوة خطوة.",
    "🐦 نَوْرَس معك… لا تستسلم.",
    "🎯 ركّز على هدفك… النجاح قريب!",
    "💪 تقدر عليها، ثقي بنفسك.",
  ];
  const [cheerIdx, setCheerIdx] = useState(0);
  const [showCheer, setShowCheer] = useState(true);

  const listRef = useRef<HTMLDivElement | null>(null);

  // ================ تحميل بيانات المستخدم + sessionId فقط ================
  useEffect(() => {
    try {
      const raw = localStorage.getItem("nawras_onboarding");
      if (raw) {
        const d = JSON.parse(raw);
        if (d?.name) setUserName(String(d.name));
        if (d?.email) setUserEmail(String(d.email));
      } else {
        const email = localStorage.getItem("nawras_account_email") || "";
        if (email) setUserEmail(email);
      }

      const storedUserId = localStorage.getItem("nawras_user_id");
      if (storedUserId) setUserId(storedUserId);

      const storedSession = localStorage.getItem(SESSION_ID_KEY);
      if (storedSession) setSessionId(storedSession);
    } catch {
      // تجاهل
    }
  }, []);

  // ================ جلب تاريخ المحادثة من DB (Supabase عبر الباك-إند) ================
  useEffect(() => {
    if (!userId) return;

    const fetchHistory = async () => {
      try {
        // لو ما في sessionId: نجيب آخر جلسة من الباك-إند (أو كل الرسائل)
        // هنا: نجيب حسب sessionId إذا موجودة، وإذا مش موجودة نجيب كل الرسائل
        const url = sessionId
          ? `${BACKEND_URL}/api/history_db?user_id=${encodeURIComponent(
              userId
            )}&session_id=${encodeURIComponent(sessionId)}`
          : `${BACKEND_URL}/api/history_db?user_id=${encodeURIComponent(
              userId
            )}`;

        const res = await fetch(url);
        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          console.error("Failed to load history_db", res.status, txt);
          return;
        }

        const data = await res.json();

        // نتوقع data = [{id, role, content, ts, session_id?}, ...]
        const mapped: Msg[] = (data || []).map((x: any) => ({
          id: String(x.id || crypto.randomUUID()),
          role: x.role === "assistant" ? "assistant" : "user",
          content: String(x.content || ""),
          ts: x.ts ? new Date(x.ts).getTime() : Date.now(),
        }));

        setHistoryMsgs(mapped);
        setMsgs(mapped);

        // إذا الباك رجّع session_id ولم يكن عندنا، خذيه
        const maybeSid =
          (data && data.length > 0 && data[0]?.session_id) || null;
        if (!sessionId && maybeSid) {
          setSessionId(String(maybeSid));
          localStorage.setItem(SESSION_ID_KEY, String(maybeSid));
        }
      } catch (err) {
        console.error("Error loading history_db", err);
      }
    };

    fetchHistory();
  }, [userId, sessionId]);

  // سكرول لأسفل عند وصول رسالة جديدة
  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [msgs]);

  // رسائل التشجيع
  useEffect(() => {
    const t = setInterval(() => {
      setCheerIdx((i) => (i + 1) % cheers.length);
      setShowCheer(true);
      setTimeout(() => setShowCheer(false), 5000);
    }, 15000);
    return () => clearInterval(t);
  }, []);

  // ✅ الدالة اللي تتكلم مع الباك إند (الإندبوينت العام /api/chat)
  async function askNawras(prompt: string): Promise<string> {
    const user_id = userId || localStorage.getItem("nawras_user_id") || "";

    if (!user_id) {
      return "لا أستطيع العثور على بيانات حسابك في نَوْرَس. جرّب تسجّل من جديد من صفحة البداية (Start).";
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id,
          question: prompt,
          session_id: sessionId, // ✅ مهم
          log_history: true,
          source: "questions_page",
        }),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        console.error("Chat API error status:", res.status, txt);
        return "صار خطأ أثناء جلب إجابة من نَوْرَس. حاولي مرة ثانية بعد قليل.";
      }

      const data = await res.json();

      // ✅ استلم session_id وخزّنه
      if (data?.session_id && typeof data.session_id === "string") {
        setSessionId(data.session_id);
        try {
          localStorage.setItem(SESSION_ID_KEY, data.session_id);
        } catch {}
      }

      if (data && typeof data.answer === "string") {
        return data.answer;
      }

      return (
        data?.assistant_answer ||
        data?.reply ||
        "تم استلام سؤالك، لكن لم تصلني إجابة واضحة من نَوْرَس."
      );
    } catch (err) {
      console.error("Chat API error:", err);
      return "تعذّر الاتصال بخادم نَوْرَس حاليًا. تأكدي أن الباك-إند يعمل على المنفذ 8000.";
    }
  }

  const onAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = q.trim();
    if (!prompt || loading) return;

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
      ts: Date.now(),
    };

    // نضيفها على الشاشة فورًا (Optimistic UI)
    setMsgs((m) => [...m, userMsg]);
    setHistoryMsgs((h) => [...h, userMsg]);

    setQ("");
    setLoading(true);

    const answerText = await askNawras(prompt);

    const answerMsg: Msg = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: answerText,
      ts: Date.now(),
    };

    setMsgs((m) => [...m, answerMsg]);
    setHistoryMsgs((h) => [...h, answerMsg]);

    setLoading(false);

    // ✅ بعد الإرسال، نعمل refresh من DB لضمان التزامن (بدون localStorage)
    // (اختياري لكن يريحك)
    try {
      if (userId) {
        const url = sessionId
          ? `${BACKEND_URL}/api/history_db?user_id=${encodeURIComponent(
              userId
            )}&session_id=${encodeURIComponent(sessionId)}`
          : `${BACKEND_URL}/api/history_db?user_id=${encodeURIComponent(userId)}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const mapped: Msg[] = (data || []).map((x: any) => ({
            id: String(x.id || crypto.randomUUID()),
            role: x.role === "assistant" ? "assistant" : "user",
            content: String(x.content || ""),
            ts: x.ts ? new Date(x.ts).getTime() : Date.now(),
          }));
          setHistoryMsgs(mapped);
          setMsgs(mapped);
        }
      }
    } catch {}
  };

  const suggested = [
    "ما معدل القبول لتخصص الطب في الجامعة الأردنية؟",
    "ما التخصصات المسموحة لحقل الهندسي؟",
    "ما شروط الانتقال بين الحقول؟",
  ];

  const logout = () => {
    try {
      localStorage.removeItem("nawras_logged_in");
    } catch {}
    window.location.href = "/login";
  };

  const newChat = () => {
    // ✅ محادثة جديدة = Session جديدة
    setMsgs([]);
    setQ("");

    setSessionId(null);
    try {
      localStorage.removeItem(SESSION_ID_KEY);
    } catch {}

    // نخلي historyMsgs تبقى لعرض “سجل الأسئلة” العام (اختياري)
    // إذا بدك السايدبار يعرض بس جلسة الحالية امسحيه:
    // setHistoryMsgs([]);
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 🔴 حذف محلي فقط (حاليًا) — لو بدك حذف من DB لازم endpoint delete
  const deleteHistoryQuestion = (id: string) => {
    setHistoryMsgs((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      if (idx === -1) return prev;
      const copy = [...prev];
      if (copy[idx + 1] && copy[idx + 1].role === "assistant") {
        copy.splice(idx, 2);
      } else {
        copy.splice(idx, 1);
      }
      return copy;
    });

    setMsgs((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      if (idx === -1) return prev;
      const copy = [...prev];
      if (copy[idx + 1] && copy[idx + 1].role === "assistant") {
        copy.splice(idx, 2);
      } else {
        copy.splice(idx, 1);
      }
      return copy;
    });
  };

  const containerClass = darkMode
    ? "min-h-screen bg-slate-900 text-slate-100"
    : "min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 text-zinc-900";

  return (
    <div dir="rtl" className={containerClass}>
      <div className="flex w-full">
        {/* ===== العمود ===== */}
        <aside
          className={`w-64 lg:w-72 min-h-screen sticky top-0 shrink-0 flex flex-col shadow-sm ${
            darkMode ? "bg-slate-900/95 border-l border-slate-700" : "bg-white"
          }`}
        >
          <div className="p-4 flex items-center justify-between">
            <div className="text-right leading-tight">
              <div className="font-extrabold text-sky-900 text-xl md:text-2xl tracking-wide"></div>
            </div>
            <div className="text-3xl" aria-hidden></div>
          </div>

          <nav className="px-4 pt-2 space-y-6">
            {mainCards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm md:text-base text-right shadow-[0_2px_8px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_14px_rgba(15,23,42,0.08)] transition-transform hover:-translate-y-0.5 ${
                  darkMode
                    ? "bg-slate-800 text-slate-100"
                    : "bg-white text-sky-900"
                }`}
              >
                <div
                  className={`w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white shadow-md`}
                >
                  <card.icon className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="flex-1 font-medium">{card.label}</span>
              </Link>
            ))}
          </nav>

          {/* سجل الأسئلة */}
          <div className="px-4 pt-4 pb-6">
            <div
              className={`rounded-2xl border p-3 shadow-sm ${
                darkMode
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white/90 border-sky-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenHistory((v) => !v)}
                  className="flex items-center gap-1 text-sm font-semibold text-sky-900"
                >
                  <span>سجل الأسئلة</span>
                  <span
                    className={`inline-block transition-transform text-[11px] ${
                      openHistory ? "rotate-90" : ""
                    }`}
                  >
                    ▶
                  </span>
                </button>

                <button
                  type="button"
                  onClick={newChat}
                  className="text-[11px] md:text-xs px-3 py-1 rounded-full bg-white text-sky-800 border border-sky-200 hover:bg-sky-50"
                >
                  محادثة جديدة
                </button>
              </div>

              {openHistory && (
                <div className="mt-2 max-h-40 overflow-auto space-y-1">
                  {historyMsgs
                    .filter((m) => m.role === "user")
                    .slice(-50)
                    .reverse()
                    .map((m) => (
                      <div key={m.id} className="flex items-center gap-1 group">
                        <button
                          title={m.content}
                          className="w-full text-right text-[11px] px-2 py-1 rounded-xl hover:bg-sky-50 line-clamp-2 text-sky-900"
                          onClick={() => setQ(m.content)}
                        >
                          • {m.content}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteHistoryQuestion(m.id)}
                          className="text-[11px] px-2 py-1 rounded-full text-red-600 hover:bg-red-50"
                          title="حذف هذا السؤال من السجل (محلي فقط)"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}

                  {historyMsgs.filter((m) => m.role === "user").length === 0 && (
                    <div className="text-[11px] text-sky-800/70">
                      لا يوجد أسئلة بعد — ابدأ بمحادثة جديدة ✨
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ===== المحتوى ===== */}
        <main className="flex-1 px-3 sm:px-6 py-4">
          {/* هيدر أفقي علوي مع الشعار + البوكسات */}
          <div className="mb-5">
            <div className="rounded-3xl bg-white/90 border border-sky-100 shadow-sm px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="w-full md:w-auto">
                <NawrasLogoLeft />
              </div>

              {/* شريط */} 
              <div className="flex flex-wrap items-center gap-2 justify-end w-full md:w-auto">
                <Link
                  href="/calendar"
                  className="inline-flex items-center gap-2 rounded-full bg-sky-600 text-white px-4 py-2 text-sm md:text-base shadow-sm hover:bg-sky-700"
                >
                  <span className="text-lg">📅</span>
                  <span className="font-semibold">التقويم والمنبّه</span>
                </Link>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-200 text-amber-900 px-4 py-2 text-sm md:text-base shadow-sm hover:bg-amber-300"
                >
                  <span className="text-lg">🔔</span>
                  <span className="font-semibold">الإشعارات</span>
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full bg-rose-200 text-rose-900 px-4 py-2 text-sm md:text-base shadow-sm hover:bg-rose-300"
                >
                  <span className="text-lg">⏰</span>
                  <span className="font-semibold">منبّه الدراسة</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-full bg-white text-red-700 border border-red-300 px-4 py-2 text-sm md:text-base font-semibold hover:bg-red-50 shadow-sm"
                >
                  <span>تسجيل الخروج</span>
                  <span className="text-lg">⏻</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-6 items-start mt-2">
            {/* صورة نورس */}
            <div>
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="p-3 rounded-3xl bg-white border shadow-sm mx-auto max-w-[300px]"
              >
                <Image
                  src="/mascot-onboard.png"
                  alt="Nawras mascot"
                  width={300}
                  height={300}
                  className="object-contain"
                  priority
                />
              </motion.div>
              <p className="text-[11px] text-zinc-500 mt-2 text-center"></p>
            </div>

            {/* الشات */}
            <div>
              <form
                onSubmit={onAsk}
                className="bg-white border rounded-2xl shadow p-2 sm:px-3 sm:py-3 flex items-center gap-2"
              >
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="اكتب سؤالك هنا…"
                  className="flex-1 outline-none px-3 py-3 text-[16px] bg-transparent"
                />
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={!q.trim() || loading}
                  className="bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white px-5 py-3 rounded-xl text-base font-semibold"
                >
                  {loading ? "…" : "اسأل"}
                </motion.button>
              </form>

              <div className="mt-3 flex flex-wrap gap-2">
                {suggested.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQ(s)}
                    className="text-xs md:text-sm text-sky-800 bg-white/70 hover:bg-white border border-sky-100 rounded-full px-3 py-1.5 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div
                ref={listRef}
                className="mt-4 space-y-3 max-h-[50vh] overflow-auto pr-1"
              >
                {msgs.length === 0 && (
                  <div className="text-sm text-zinc-500">
                    اكتب سؤالك وستظهر الإجابة هنا.
                  </div>
                )}

                {msgs.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl border p-3 ${
                      m.role === "user" ? "bg-white" : "bg-sky-50 border-sky-100"
                    }`}
                  >
                    <div className="text-xs text-zinc-500 mb-1">
                      {m.role === "user" ? "سؤالك" : "نَوْرَس • الإجابة"}
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {m.content}
                    </div>
                    {m.role === "assistant" && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.05 }}
                        className="mt-2 text-[11px] text-sky-700 flex items-center gap-1"
                      >
                        <motion.span
                          animate={{ y: [0, -2, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          🐦
                        </motion.span>
                        <span>نَوْرَس معك — بالتوفيق! ✨</span>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* فقاعة تشجيع */}
      {showCheer && (
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 10, opacity: 0 }}
          className="fixed bottom-24 left-6 z-50 max-w-xs bg-white/95 border border-sky-200 shadow-lg rounded-3xl px-4 py-3 text-sm flex items-center gap-2"
        >
          <span className="text-lg">💬</span>
          <span className="leading-relaxed text-sky-900">
            {cheers[cheerIdx]}
          </span>
        </motion.div>
      )}

      {/* أيقونة رسالة */}
      <motion.div
        className="fixed bottom-6 left-6 z-40 rounded-full bg-sky-600 text-white p-3 shadow-lg"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Mail className="w-5 h-5" />
      </motion.div>
    </div>
  );
}
