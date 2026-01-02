"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const BACKEND =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://127.0.0.1:8000";



export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // لو الحساب غير مفعل
  const [needVerify, setNeedVerify] = useState(false);
  const [code, setCode] = useState("");
  const [info, setInfo] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // مهم للكوكي
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        // لو السبب أنه غير verified
        if (body?.code === "EMAIL_NOT_VERIFIED") {
          setNeedVerify(true);
          setInfo("حسابك غير مُفعّل. أرسلنا/سنرسل كود للتفعيل.");
          // اطلب إرسال كود
          await fetch(`${BACKEND}/api/auth/request_email_code`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email: email.trim().toLowerCase() }),
          }).catch(() => {});
        } else {
          setErr(body?.detail || "فشل تسجيل الدخول.");
        }
        setLoading(false);
        return;
      }

      // نجاح: الكوكي انحط
      router.push("/questions");
    } catch (e) {
      console.error(e);
      setErr("تعذر الاتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  };

  const submitVerify = async () => {
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/auth/verify_email_code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(body?.detail || "الكود غير صحيح.");
        setLoading(false);
        return;
      }

      setNeedVerify(false);
      setInfo("تم تفعيل الحساب. سجّلي دخول الآن.");
    } catch (e) {
      console.error(e);
      setErr("تعذر الاتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white px-4">
      <form onSubmit={handleLogin} className="w-full max-w-md bg-white border rounded-2xl shadow p-6">
        <h1 className="text-2xl font-extrabold text-sky-700 mb-4">تسجيل الدخول</h1>

        {info && <div className="mb-3 text-sm bg-sky-50 border border-sky-200 rounded-lg p-3 text-sky-800">{info}</div>}
        {err && <div className="mb-3 text-sm bg-rose-50 border border-rose-200 rounded-lg p-3 text-rose-700">{err}</div>}

        <label className="block text-sm text-zinc-600 mb-1">البريد الإلكتروني</label>
        <input
          type="email"
          className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label className="block text-sm text-zinc-600 mb-1 mt-3">كلمة المرور</label>
        <input
          type="password"
          className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
          placeholder="********"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
        >
          {loading ? "جارٍ الدخول…" : "دخول"}
        </button>

        {needVerify && (
          <div className="mt-5 border-t pt-4">
            <p className="text-sm text-zinc-600 mb-2">أدخل كود التفعيل:</p>
            <input
              className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
              placeholder="123456"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button
              type="button"
              onClick={submitVerify}
              disabled={loading || code.trim().length < 4}
              className="mt-3 w-full border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50 disabled:opacity-60"
            >
              تأكيد الكود
            </button>
          </div>
        )}

        <p className="text-sm text-zinc-600 mt-4">
          لست مسجّل؟{" "}
          <a href="/start" className="text-sky-700 hover:underline">سجّل الآن</a>
        </p>
      </form>
    </main>
  );
}
