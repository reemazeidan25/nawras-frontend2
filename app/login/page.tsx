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
  <main
    dir="rtl"
    className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white px-4"
  >
    <div className="w-full max-w-md">
      <div className="bg-white border rounded-2xl shadow p-6">
        <h1 className="text-2xl font-extrabold text-sky-700 mb-3 text-center">
          تسجيل الدخول
        </h1>

        {/* Alerts */}
        {info && (
          <div className="mb-3 text-sm bg-sky-50 border border-sky-200 rounded-xl p-3 text-sky-800">
            {info}
          </div>
        )}
        {err && (
          <div className="mb-3 text-sm bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-700">
            {err}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setNeedVerify(false);
              setResetMode(false);
              setErr(null);
              setInfo(null);
            }}
            className={`rounded-xl py-2 text-sm border ${
              !needVerify && !resetMode
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            دخول
          </button>

          <button
            type="button"
            onClick={() => {
              setNeedVerify(true);
              setResetMode(false);
              setErr(null);
              setInfo("أدخلي الإيميل ثم اضغطي إرسال كود التفعيل.");
            }}
            className={`rounded-xl py-2 text-sm border ${
              needVerify
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            تفعيل
          </button>

          <button
            type="button"
            onClick={() => {
              setResetMode(true);
              setNeedVerify(false);
              setErr(null);
              setInfo("أدخلي الإيميل ثم اضغطي إرسال كود الاسترجاع.");
            }}
            className={`rounded-xl py-2 text-sm border ${
              resetMode
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
            }`}
          >
            استرجاع
          </button>
        </div>

        {/* Email */}
        <label className="block text-sm text-zinc-600 mb-1">البريد الإلكتروني</label>
        <input
          type="email"
          className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* Login form */}
        {!needVerify && !resetMode && (
          <form onSubmit={handleLogin} className="mt-3">
            <label className="block text-sm text-zinc-600 mb-1 mt-3">
              كلمة المرور
            </label>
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

            <p className="text-sm text-zinc-600 mt-4 text-center">
              لست مسجّل؟{" "}
              <a href="/start" className="text-sky-700 hover:underline">
                سجّل الآن
              </a>
            </p>
          </form>
        )}

        {/* Verify */}
        {needVerify && (
          <div className="mt-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resendVerify}
                disabled={loading || !email.trim()}
                className="flex-1 border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50 disabled:opacity-60"
              >
                {loading ? "..." : "إرسال كود التفعيل"}
              </button>
            </div>

            <label className="block text-sm text-zinc-600 mb-1 mt-4">
              كود التفعيل
            </label>
            <input
              className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
              placeholder="123456"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />

            <button
              type="button"
              onClick={submitVerify}
              disabled={loading || code.trim().length < 4}
              className="mt-3 w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
            >
              تأكيد التفعيل
            </button>
          </div>
        )}

        {/* Reset */}
        {resetMode && (
          <div className="mt-4">
            <button
              type="button"
              onClick={requestReset}
              disabled={loading || !email.trim()}
              className="w-full border border-sky-200 text-sky-800 py-3 rounded-xl font-semibold hover:bg-sky-50 disabled:opacity-60"
            >
              {loading ? "..." : "إرسال كود الاسترجاع"}
            </button>

            <label className="block text-sm text-zinc-600 mb-1 mt-4">
              كود الاسترجاع
            </label>
            <input
              className="w-full rounded-xl border px-3 py-3 text-base outline-none focus:border-sky-500"
              placeholder="123456"
              inputMode="numeric"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
            />

            <label className="block text-sm text-zinc-600 mb-1 mt-3">
              كلمة مرور جديدة (8+)
            </label>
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
              className="mt-3 w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
            >
              تغيير كلمة المرور
            </button>
          </div>
        )}
      </div>
    </div>
  </main>
);
}
