"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { BACKEND } from "@/app/lib/config";

function isGmail(email: string) {
  const e = email.trim().toLowerCase();
  return e.endsWith("@gmail.com") && /^[^\s@]+@gmail\.com$/.test(e);
}

/* -------------------- الأنواع والبيانات -------------------- */
type Grade = "11" | "12" | "";
type Track = "academic" | "vocational" | "";
type AcademicField =
  | "health"
  | "engineering"
  | "business"
  | "scienceTech"
  | "lawSharia"
  | "langSoc"
  | "";
type Gender = "أنثى" | "ذكر" | "";
type StudySource = "school" | "private" | "institutes" | "online" | "other" | "";

const GOVERNORATES = [
  "عمّان","إربد","الزرقاء","البلقاء","المفرق","الكرك","الطفيلة","معان","العقبة","مادبا","جرش","عجلون",
];

const ACADEMIC_FIELDS: { key: AcademicField; title: string }[] = [
  { key: "health", title: "الحقل الصحي" },
  { key: "engineering", title: "الحقل الهندسي" },
  { key: "business", title: "حقل الأعمال" },
  { key: "scienceTech", title: "حقل العلوم والتكنولوجيا" },
  { key: "lawSharia", title: "حقل القانون والعلوم الشرعية" },
  { key: "langSoc", title: "حقل اللغات والعلوم الاجتماعية" },
];

const FIELD_INTERESTS: Record<AcademicField, string[]> = {
  health: ["طب بشري","طب أسنان","صيدلة","تمريض","علوم مخبرية","علاج طبيعي","تغذية سريرية"],
  engineering: ["هندسة كهربائية","هندسة ميكانيكية","هندسة مدنية","هندسة برمجيات","هندسة اتصالات","هندسة صناعية"],
  business: ["إدارة أعمال","محاسبة","تمويل ومصارف","تجارة إلكترونية","ريادة أعمال","تسويق"],
  scienceTech: ["علوم حاسوب","ذكاء اصطناعي","علم بيانات","أمن سيبراني","رياضيات تطبيقية","فيزياء تطبيقية"],
  lawSharia: ["قانون","فقه وأصول","مصارف إسلامية","دراسات قانونية"],
  langSoc: ["لغة عربية","لغة إنجليزية","ترجمة","علوم اجتماعية","علم نفس","علاقات دولية"],
  "": [],
};

const VOCATIONAL_INTERESTS = [
  "هندسة سيارات","كهرباء عامة","تبريد وتكييف","نجارة وألمنيوم","فنون طهي","تصميم جرافيك","شبكات وحاسوب",
];

/* -------------------- الحالة -------------------- */
type OnboardingState = {
  grade: Grade;
  studySource: StudySource;
  track: Track;
  academicField: AcademicField;
  interests: string[];
  schoolName: string;
  governorate: string;
  name: string;
  age: string;
  gender: Gender;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

const emptyState: OnboardingState = {
  grade: "",
  studySource: "",
  track: "",
  academicField: "",
  interests: [],
  schoolName: "",
  governorate: "",
  name: "",
  age: "",
  gender: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function Start() {
  const router = useRouter();

  const LAST_STEP = 6;

  const [step, setStep] = useState<number>(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [data, setData] = useState<OnboardingState>(emptyState);

  // مرحلة التحقق
  const [phase, setPhase] = useState<"form" | "verify">("form");
  const [verifyCode, setVerifyCode] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const currentInterests = useMemo(() => {
    if (data.track === "vocational") return VOCATIONAL_INTERESTS;
    if (data.track === "academic") return FIELD_INTERESTS[data.academicField] ?? [];
    return [];
  }, [data.track, data.academicField]);

  const canNext = useMemo(() => {
    if (step === 0) return data.grade !== "";
    if (step === 1) return data.studySource !== "";
    if (step === 2) {
      if (data.track === "") return false;
      if (data.track === "academic") return data.academicField !== "";
      return true;
    }
    if (step === 3) return data.interests.length > 0;
    if (step === 4) return data.schoolName.trim().length >= 3 && !!data.governorate;
    if (step === 5) {
      const ok =
        data.name.trim().length >= 4 &&
        !!data.gender &&
        /^\d{1,2}$/.test(data.age || "") &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "") &&
        /^\+?\d{7,15}$/.test(data.phone || "") &&
        data.password.length >= 8 &&
        data.password === data.confirmPassword;
      return ok;
    }
    return true;
  }, [step, data]);

  const goNext = () => { setDir(1); setStep((s) => Math.min(s + 1, LAST_STEP)); };
  const goPrev = () => { setDir(-1); setStep((s) => Math.max(s - 1, 0)); };

  const slideVariants = {
    initial: (direction: 1 | -1) => ({ opacity: 0, x: 40 * direction }),
    animate: { opacity: 1, x: 0, transition: { duration: 0.38 } },
    exit: (direction: 1 | -1) => ({ opacity: 0, x: -40 * direction, transition: { duration: 0.32 } }),
  };

  const OptionCard: React.FC<{
    selected?: boolean;
    onClick: () => void;
    children: React.ReactNode;
    disabled?: boolean;
  }> = ({ selected, onClick, children, disabled }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl border p-5 md:p-6 text-right text-lg transition
        ${selected ? "border-sky-600 bg-sky-50" : "border-zinc-200 hover:border-sky-300"}
        ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  );

  async function finishRegister() {
  setSubmitLoading(true);
  setSubmitError(null);
  setHint(null);

  // ✅ تحقق Gmail
  if (!isGmail(data.email)) {
    setSubmitError("التسجيل متاح فقط باستخدام Gmail (example@gmail.com).");
    setSubmitLoading(false);
    return;
  }


    try {
      // 1) Register
      const res = await fetch(`${BACKEND}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // مهم للكوكي
        body: JSON.stringify({
          name: data.name,
          email: data.email.trim().toLowerCase(),
          password: data.password,
          grade: data.grade,
          school: data.schoolName,
          path: data.track,
          field: data.academicField,
          phone: data.phone,
          governorate: data.governorate,
          interests: data.interests,
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(body?.detail || "فشل التسجيل. تأكدي من البيانات.");
        setSubmitLoading(false);
        return;
      }

      // 2) Request email code
      const res2 = await fetch(`${BACKEND}/api/auth/request_email_code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
      });

      const body2 = await res2.json().catch(() => ({}));
      if (!res2.ok) {
        setSubmitError(body2?.detail || "تم التسجيل لكن فشل إرسال كود التحقق.");
        setSubmitLoading(false);
        return;
      }

      setHint("تم إرسال كود التحقق إلى بريدك. أدخليه لإكمال التفعيل.");
      setPhase("verify");
    } catch (e) {
      console.error(e);
      setSubmitError("صار خطأ أثناء الاتصال بالسيرفر.");
    } finally {
      setSubmitLoading(false);
    }
  }

  async function submitVerify() {
    setVerifyError(null);
    setSubmitLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/auth/verify_email_code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: data.email.trim().toLowerCase(),
          code: verifyCode.trim(),
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setVerifyError(body?.detail || "الكود غير صحيح أو انتهت صلاحيته.");
        setSubmitLoading(false);
        return;
      }

      // بعد التحقق: ودّيه عاللوجين
      router.push("/login");
    } catch (e) {
      console.error(e);
      setVerifyError("فشل الاتصال بالسيرفر.");
    } finally {
      setSubmitLoading(false);
    }
  }

  // -------- UI --------
  if (phase === "verify") {
    return (
      <main dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white px-4">
        <div className="w-full max-w-md bg-white border rounded-2xl shadow p-6">
          <div className="flex items-center gap-3 mb-3">
            <Image src="/mascot-onboard.png" alt="Nawras" width={44} height={44} />
            <h1 className="text-2xl font-extrabold text-sky-700">تأكيد البريد الإلكتروني</h1>
          </div>

          {hint && <div className="mb-3 text-sm bg-sky-50 border border-sky-200 rounded-lg p-3 text-sky-800">{hint}</div>}
          {verifyError && <div className="mb-3 text-sm bg-rose-50 border border-rose-200 rounded-lg p-3 text-rose-700">{verifyError}</div>}

          <label className="block text-sm text-zinc-600 mb-1">الكود (6 أرقام)</label>
          <input
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
            placeholder="مثال: 123456"
            inputMode="numeric"
          />

          <button
            onClick={submitVerify}
            disabled={submitLoading || verifyCode.trim().length < 4}
            className="mt-4 w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
          >
            {submitLoading ? "جارٍ التحقق…" : "تأكيد"}
          </button>

          <button
            onClick={async () => {
              setSubmitLoading(true);
              await fetch(`${BACKEND}/api/auth/request_email_code`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
              }).catch(() => {});
              setSubmitLoading(false);
            }}
            className="mt-3 w-full border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50"
          >
            إعادة إرسال الكود
          </button>
        </div>
      </main>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-sky-50 to-white text-zinc-900">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="w-full flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Image src="/mascot-onboard.png" alt="Nawras logo" width={48} height={48} className="object-contain" priority />
            <span className="text-xl font-bold text-zinc-800">نَوْرَس — Nawras</span>
          </div>
          <div className="text-sm text-zinc-500">خطوة {step + 1} من {LAST_STEP + 1}</div>
        </header>

        <div className="flex justify-center mb-4">
          <Image src="/mascot-onboard.png" alt="Nawras Mascot" width={180} height={180} className="object-contain drop-shadow-sm" priority />
        </div>

        <div className="rounded-3xl border border-sky-100 bg-white shadow-lg p-6 md:p-10">
          <AnimatePresence mode="wait" custom={dir}>
            {step === 0 && (
              <motion.div key="step-0" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h1 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">أنت في أي صف؟</h1>
                <p className="text-zinc-600 mb-6">اختر الصف الدراسي الحالي.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <OptionCard selected={data.grade === "11"} onClick={() => setData({ ...data, grade: "11" })}>الصف الحادي عشر (11)</OptionCard>
                  <OptionCard selected={data.grade === "12"} onClick={() => setData({ ...data, grade: "12" })}>الصف الثاني عشر (12)</OptionCard>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step-1" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h2 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">ما هو مصدر دراستك؟</h2>
                <p className="text-zinc-600 mb-6">اختر المصدر الأساسي.</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <OptionCard selected={data.studySource === "school"} onClick={() => setData({ ...data, studySource: "school" })}>مدرسة</OptionCard>
                  <OptionCard selected={data.studySource === "private"} onClick={() => setData({ ...data, studySource: "private" })}>درس خصوصي</OptionCard>
                  <OptionCard selected={data.studySource === "institutes"} onClick={() => setData({ ...data, studySource: "institutes" })}>معاهد</OptionCard>
                  <OptionCard selected={data.studySource === "online"} onClick={() => setData({ ...data, studySource: "online" })}>منصات أونلاين</OptionCard>
                  <OptionCard selected={data.studySource === "other"} onClick={() => setData({ ...data, studySource: "other" })}>أخرى</OptionCard>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step-2" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h2 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">ما هو مسارك؟</h2>
                <p className="text-zinc-600 mb-6">أكاديمي أم مهني؟</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                  <OptionCard selected={data.track === "academic"} onClick={() => setData({ ...data, track: "academic" })}>أكاديمي</OptionCard>
                  <OptionCard selected={data.track === "vocational"} onClick={() => setData({ ...data, track: "vocational", academicField: "" })}>مهني</OptionCard>
                </div>

                {data.track === "academic" && (
                  <>
                    <h3 className="text-2xl font-bold text-sky-700 mb-3">اختر الحقل الأكاديمي:</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {ACADEMIC_FIELDS.map((f) => (
                        <OptionCard key={f.key} selected={data.academicField === f.key} onClick={() => setData({ ...data, academicField: f.key })}>
                          {f.title}
                        </OptionCard>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step-3" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h2 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">ما هي ميولك الجامعية؟</h2>
                <p className="text-zinc-600 mb-6">
                  {data.track === "academic"
                    ? "الخيارات حسب الحقل الأكاديمي الذي اخترته."
                    : data.track === "vocational"
                    ? "خيارات مناسبة للمسار المهني."
                    : "اختر مسارك أولًا."}
                </p>

                <div className="flex flex-wrap gap-3">
                  {currentInterests.map((it) => {
                    const selected = data.interests.includes(it);
                    return (
                      <button
                        type="button"
                        key={it}
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            interests: selected ? d.interests.filter((x) => x !== it) : [...d.interests, it],
                          }))
                        }
                        className={`px-5 py-2 rounded-full border text-base transition ${
                          selected ? "bg-sky-600 text-white border-sky-600" : "border-zinc-300 hover:border-sky-300"
                        }`}
                      >
                        {it}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step-4" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h2 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">معلومات المدرسة</h2>
                <p className="text-zinc-600 mb-6">أدخل اسم المدرسة واختر المحافظة.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">اسم المدرسة</label>
                    <input
                      className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.schoolName}
                      onChange={(e) => setData({ ...data, schoolName: e.target.value })}
                      placeholder="مثال: مدرسة التربية الريادية"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">المحافظة</label>
                    <select
                      className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.governorate}
                      onChange={(e) => setData({ ...data, governorate: e.target.value })}
                    >
                      <option value="">اختر المحافظة…</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="step-5" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit">
                <h2 className="text-3xl md:text-4xl font-extrabold text-sky-700 mb-3">تسجيل المعلومات</h2>
                <p className="text-zinc-600 mb-6">املأ الحقول التالية ثم ابدأ.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-sm text-zinc-600 mb-1">الاسم الكامل</label>
                    <input className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })}
                      placeholder="مثال: ريما إبراهيم زيدان" required />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">العمر</label>
                    <input className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.age} onChange={(e) => setData({ ...data, age: e.target.value })}
                      placeholder="مثال: 17" inputMode="numeric" required />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">الجنس</label>
                    <select className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.gender}
                      onChange={(e) => setData({ ...data, gender: e.target.value as Gender })}
                      required>
                      <option value="">اختار…</option>
                      <option>أنثى</option>
                      <option>ذكر</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">البريد الإلكتروني</label>
                    <input className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })}
                      placeholder="example@email.com" type="email" required />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">رقم الهاتف</label>
                    <input className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })}
                      placeholder="+9627xxxxxxxx" inputMode="tel" required />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">كلمة المرور (8+)</label>
                    <input
                      type="password"
                      className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.password}
                      onChange={(e) => setData({ ...data, password: e.target.value })}
                      placeholder="********"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-600 mb-1">تأكيد كلمة المرور</label>
                    <input
                      type="password"
                      className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
                      value={data.confirmPassword}
                      onChange={(e) => setData({ ...data, confirmPassword: e.target.value })}
                      placeholder="********"
                      required
                    />
                    {data.confirmPassword && data.password !== data.confirmPassword && (
                      <p className="text-xs text-rose-600 mt-1">كلمة المرور غير متطابقة.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div key="step-6" custom={dir} variants={slideVariants} initial="initial" animate="animate" exit="exit" className="text-center">
                <h3 className="text-3xl font-bold text-sky-700 mb-2">جاهزين نبدأ؟</h3>
                <p className="text-zinc-600 mb-3">بعد التسجيل سنرسل كود تأكيد للبريد.</p>

                {submitError && <p className="text-sm text-red-600 mb-3">{submitError}</p>}

                <motion.button
                  onClick={finishRegister}
                  whileHover={!submitLoading ? { scale: 1.02 } : {}}
                  whileTap={!submitLoading ? { scale: 0.98 } : {}}
                  disabled={submitLoading}
                  className="bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white px-10 py-3 rounded-xl text-lg font-semibold"
                >
                  {submitLoading ? "جارٍ إنشاء الحساب…" : "إنشاء الحساب وإرسال كود"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between">
            <motion.button
              onClick={goPrev}
              disabled={step === 0 || submitLoading}
              className={`px-4 py-2 rounded-lg border border-sky-600 text-sky-700 transition ${
                step === 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-sky-50"
              }`}
            >
              ← رجوع
            </motion.button>

            {step < LAST_STEP ? (
              <motion.button
                onClick={goNext}
                disabled={!canNext || submitLoading}
                className={`px-7 py-2.5 rounded-xl font-semibold text-white text-base ${
                  canNext ? "bg-sky-600 hover:bg-sky-700" : "bg-zinc-300 cursor-not-allowed"
                }`}
              >
                التالي
              </motion.button>
            ) : (
              <div />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
