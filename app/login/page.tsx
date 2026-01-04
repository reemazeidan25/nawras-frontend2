"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BACKEND } from "@/app/lib/config";

function isGmail(email: string) {
  const e = email.trim().toLowerCase();
  return e.endsWith("@gmail.com") && /^[^\s@]+@gmail\.com$/.test(e);
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // reset password only
  const [resetMode, setResetMode] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    setLoading(true);

    if (!isGmail(email)) {
      setErr("فقط حسابات Gmail مسموحة (example@gmail.com).");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${BACKEND}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = body?.detail;

        if (res.status === 403 && detail?.code === "EMAIL_NOT_VERIFIED") {
          setErr("حسابك غير مُفعّل. ارجعي لصفحة التسجيل لتفعيل الحساب.");
          setLoading(false);
          return;
        }

        const msg =
          typeof detail === "string"
            ? detail
            : detail?.message
            ? detail.message
            : "فشل تسجيل الدخول.";
        setErr(msg);
        setLoading(false);
        return;
      }

      // ✅ خزّني user_id عشان questions page تشتغل
      try {
        if (body?.user_id) localStorage.setItem("nawras_user_id", String(body.user_id));
        localStorage.setItem("nawras_account_email", email.trim().toLowerCase());

        // optional: نخزن الاسم لتظهر بالواجهة
        if (body?.name || body?.email) {
          localStorage.setItem(
            "nawras_onboarding",
            JSON.stringify({ name: body?.name || "مستخدم", email: body?.email || email.trim().toLowerCase() })
          );
        }
           // بعد نجاح login
if (body?.token) {
  localStorage.setItem("nawras_token", body.token);
}

        localStorage.setItem("nawras_logged_in", "1");
      } catch {}

      router.push("/questions");
    } catch (e) {
      console.error(e);
      setErr("تعذر الاتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  };

  const requestReset = async () => {
    setErr(null);
    setInfo(null);
    setLoading(true);

    if (!isGmail(email)) {
      setErr("فقط حسابات Gmail مسموحة (example@gmail.com).");
      setLoading(false);
      return;
    }

    try {
      await fetch(`${BACKEND}/api/auth/request_password_reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      setResetMode(true);
      setInfo("إذا الإيميل موجود، أرسلنا كود لاسترجاع كلمة المرور على بريدك الإلكتروني.");
    } catch (e) {
      console.error(e);
      setErr("تعذر الاتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async () => {
    setErr(null);
    setInfo(null);
    setLoading(true);

    if (!isGmail(email)) {
      setErr("فقط حسابات Gmail مسموحة (example@gmail.com).");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${BACKEND}/api/auth/reset_password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: resetCode.trim(),
          new_password: newPassword,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = body?.detail;
        const msg =
          typeof detail === "string"
            ? detail
            : detail?.message
            ? detail.message
            : "فشل تغيير كلمة المرور.";
        setErr(msg);
        setLoading(false);
        return;
      }

      setResetMode(false);
      setResetCode("");
      setNewPassword("");
      setInfo("تم تغيير كلمة المرور. جرّبي تسجّلي دخول الآن.");
    } catch (e) {
      console.error(e);
      setErr("تعذر الاتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white px-4">
      <div className="w-full max-w-md">
        <div className="bg-white border rounded-2xl shadow p-6">
          <h1 className="text-2xl font-extrabold text-sky-700 mb-3 text-center">تسجيل الدخول</h1>

          {info && <div className="mb-3 text-sm bg-sky-50 border border-sky-200 rounded-xl p-3 text-sky-800">{info}</div>}
          {err && <div className="mb-3 text-sm bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-700">{err}</div>}

          <label className="block text-sm text-zinc-600 mb-1">البريد الإلكتروني (Gmail فقط)</label>
          <input
            type="email"
            className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
            placeholder="example@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {!resetMode ? (
            <form onSubmit={handleLogin} className="mt-3">
              <label className="block text-sm text-zinc-600 mb-1 mt-3">كلمة المرور</label>
              <input
                type="password"
                className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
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

              <button
                type="button"
                onClick={requestReset}
                disabled={loading || !email.trim()}
                className="mt-3 w-full border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50 disabled:opacity-60"
              >
                نسيت كلمة المرور؟
              </button>

              <p className="text-sm text-zinc-600 mt-4 text-center">
                لست مسجّل؟{" "}
                <a href="/start" className="text-sky-700 hover:underline">
                  سجّل الآن
                </a>
              </p>
            </form>
          ) : (
            <div className="mt-4">
              <label className="block text-sm text-zinc-600 mb-1">كود الاسترجاع</label>
              <input
                className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
                placeholder="123456"
                inputMode="numeric"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
              />

              <label className="block text-sm text-zinc-600 mb-1 mt-3">كلمة مرور جديدة (8+)</label>
              <input
                type="password"
                className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
                placeholder="********"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={submitReset}
                disabled={loading || resetCode.trim().length < 4 || newPassword.length < 8}
                className="mt-4 w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
              >
                {loading ? "..." : "تغيير كلمة المرور"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setResetCode("");
                  setNewPassword("");
                  setErr(null);
                  setInfo(null);
                }}
                className="mt-3 w-full border border-zinc-200 text-zinc-700 py-3 rounded-xl font-semibold hover:bg-zinc-50"
              >
                رجوع لتسجيل الدخول
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
