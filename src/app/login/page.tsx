import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser, googleConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تسجيل الدخول", alternates: { canonical: "/login" } };

const ERRORS: Record<string, string> = {
  not_configured: "تسجيل الدخول بجوجل غير مُفعّل بعد على هذا الموقع (يحتاج مفاتيح Google OAuth).",
  denied: "تم إلغاء تسجيل الدخول.",
  state: "انتهت صلاحية محاولة الدخول، حاول مرة أخرى.",
  token: "تعذّر التحقق من حساب جوجل، حاول مرة أخرى.",
  profile: "تعذّر قراءة بيانات حسابك من جوجل.",
  server: "حدث خطأ في الخادم، حاول لاحقًا.",
};

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  const sp = await searchParams;
  const configured = googleConfigured();
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || `${proto}://${host}`).replace(/\/$/, "");

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="rounded-3xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <div className="text-6xl">🪔</div>
        <h1 className="mt-3 text-3xl font-black text-indigo-950">مرحبًا بك في نبراس</h1>
        <p className="mt-2 leading-8 text-slate-600">سجّل الدخول بحساب جوجل لحفظ ملخصاتك وامتحاناتك وتقدّمك في المنهج على أي جهاز.</p>

        {sp.error && (
          <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{ERRORS[sp.error] ?? "حدث خطأ غير متوقع."}</p>
        )}

        <a
          href={configured ? "/api/auth/google" : undefined}
          aria-disabled={!configured}
          className={`mt-6 flex items-center justify-center gap-3 rounded-xl border px-5 py-3 font-extrabold transition ${
            configured ? "border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:shadow" : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
          }`}
        >
          <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
          </svg>
          المتابعة باستخدام جوجل
        </a>

        <Link href="/" className="mt-4 inline-block text-sm font-bold text-indigo-700 underline">
          أو تصفّح المنصة كضيف
        </Link>
      </div>

      {!configured && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-right text-sm leading-7 text-amber-900">
          <h2 className="font-black">لمالك الموقع: تفعيل الدخول بجوجل</h2>
          <ol className="mt-2 list-decimal space-y-1 pr-5">
            <li>
              من <b>Google Cloud Console ← APIs &amp; Services ← Credentials</b> أنشئ <b>OAuth client ID</b> من نوع Web application.
            </li>
            <li>
              أضف إلى <b>Authorized redirect URIs</b> هذا الرابط بالضبط:
              <code dir="ltr" className="my-1 block break-all rounded bg-white px-2 py-1 text-left text-xs">{origin}/api/auth/google/callback</code>
            </li>
            <li>
              أضف متغيرات البيئة: <code dir="ltr">GOOGLE_CLIENT_ID</code> و <code dir="ltr">GOOGLE_CLIENT_SECRET</code> و <code dir="ltr">AUTH_SECRET</code> (نص عشوائي طويل)، ثم أعد تشغيل الموقع.
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}
