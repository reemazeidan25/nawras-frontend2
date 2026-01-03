"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BACKEND } from "@/app/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // verify email
  const [needVerify, setNeedVerify] = useState(false);
  const [code, setCode] = useState("");
  const [info, setInfo] = useState<string | null>(null);

  // reset password
  const [resetMode, setResetMode] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    setLoading(true);

    console.log("BACKEND =", BACKEND);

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

        const msg =
          typeof detail === "string"
            ? detail
            : detail?.message
            ? detail.message
            : "فشل تسجيل الدخول.";

        if (res.status === 403 && detail?.code === "EMAIL_NOT_VERIFIED") {
          setNeedVerify(true);
          setResetMode(false);
          setInfo("حسابك غير مُفعّل. أرسلنا/سنرسل كود للتفعيل.");

          await fetch(`${BACKEND}/api/auth/request_email_code`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email: email.trim().toLowerCase() }),
          }).catch(() => {});
        } else {
          setErr(msg);
        }

        setLoading(false);
        return;
      }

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
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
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
            : "الكود غير صحيح.";
        setErr(msg);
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

  const resendVerify = async () => {
    setErr(null);
    setInfo(null);
    setLoading(true);
    try {
      await fetch(`${BACKEND}/api/auth/request_email_code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setNeedVerify(true);
      setResetMode(false);
      setInfo("إذا الحساب موجود وغير مُفعّل، أرسلنا كود التفعيل.");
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
    try {
      await fetch(`${BACKEND}/api/auth/request_password_reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      setResetMode(true);
      setNeedVerify(false);
      setInfo("إذا الإيميل موجود، أرسلنا كود لاسترجاع كلمة المرور (تفقدي Logs حالياً).");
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

        {/* أدوات تحت زر الدخول */}
        <div className="mt-3 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={requestReset}
            disabled={loading || !email.trim()}
            className="text-sky-700 hover:underline disabled:opacity-60"
          >
            نسيت كلمة المرور؟
          </button>

          <button
            type="button"
            onClick={resendVerify}
            disabled={loading || !email.trim()}
            className="text-sky-700 hover:underline disabled:opacity-60"
          >
            إعادة إرسال كود التفعيل
          </button>
        </div>

        {/* Reset password UI */}
        {resetMode && (
          <div className="mt-5 border-t pt-4">
            <p className="text-sm text-zinc-600 mb-2">استرجاع كلمة المرور:</p>

            <input
              className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500 mb-3"
              placeholder="كود الاسترجاع"
              inputMode="numeric"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
            />

            <input
              type="password"
              className="w-full rounded-xl border px-3 py-3 text-lg outline-none focus:border-sky-500"
              placeholder="كلمة مرور جديدة (8+)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={submitReset}
              disabled={loading || resetCode.trim().length < 4 || newPassword.length < 8}
              className="mt-3 w-full border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50 disabled:opacity-60"
            >
              تغيير كلمة المرور
            </button>
          </div>
        )}

        {/* Verify email UI */}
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
          <a href="/start" className="text-sky-700 hover:underline">
            سجّل الآن
          </a>
        </p>
      </form>
    </main>
  );
}
