"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import emailjs from "@emailjs/browser";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  RefreshCw,
} from "lucide-react";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Gujarat",
  "Haryana",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other",
];

const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";

const isEmailJsConfigured = Boolean(
  EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY
);

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const [step, setStep] = useState<"details" | "otp" | "done">("details");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    state: "Odisha",
    city: "",
  });
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [devOtpPreview, setDevOtpPreview] = useState("");
  const [emailSentMsg, setEmailSentMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdCode, setCreatedCode] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  async function requestAndSendOtp() {
    setError("");
    setEmailSentMsg("");
    setDevOtpPreview("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send Email OTP.");
        return;
      }

      setOtpToken(data.otpToken);

      const serviceId = data.emailJs?.serviceId || EMAILJS_SERVICE_ID;
      const templateId = data.emailJs?.templateId || EMAILJS_TEMPLATE_ID;
      const publicKey = data.emailJs?.publicKey || EMAILJS_PUBLIC_KEY;

      if (serviceId && templateId && publicKey) {
        await emailjs.send(
          serviceId,
          templateId,
          {
            to_name: form.fullName,
            name: form.fullName,
            to_email: form.email,
            email: form.email,
            otp: data.otp,
            otp_code: data.otp,
            passcode: data.otp,
            company_name: "Strongmate Chemicals Pvt. Ltd.",
          },
          { publicKey }
        );
        setEmailSentMsg(
          `A 6-digit verification OTP has been sent to ${form.email} via EmailJS.`
        );
      } else {
        setDevOtpPreview(data.otp);
        setEmailSentMsg(
          "EmailJS keys are not set in .env yet — use the preview OTP below or add your EmailJS keys to send real emails."
        );
      }

      setResendCooldown(60);
      setStep("otp");
    } catch (err) {
      console.error("EmailJS / OTP error:", err);
      setError(
        "Failed to send Email OTP. Please verify your EmailJS Service ID, Template ID, and Public Key."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    await requestAndSendOtp();
  }

  async function handleVerifyAndRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          otp,
          otpToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP verification or registration failed.");
        return;
      }
      setCreatedCode(data.candidate.candidateCode);
      setStep("done");
      setTimeout(() => {
        router.push(redirectTarget);
        router.refresh();
      }, 1500);
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-[2rem] border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-slate-200/70 text-xs font-semibold text-[#101827] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </Link>
          <Image
            src="/images/strongmate-logo.webp"
            alt="Strongmate"
            width={110}
            height={28}
            className="h-5.5 w-auto object-contain"
          />
          <span className="text-[11px] font-bold text-[#E31828] px-2.5 py-1 rounded-full bg-red-50">
            Email OTP
          </span>
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-[#101827] tracking-tight">
            {step === "otp" ? "Verify Email OTP" : "Create Account"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {step === "otp"
              ? `Enter the 6-digit OTP sent to ${form.email}`
              : "Register with Email OTP verification to receive your SMC-CAND ID."}
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F6FA] border border-slate-200/80">
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
            className="text-center py-2 rounded-full text-xs font-bold text-slate-600 hover:text-[#101827] transition-colors"
          >
            Sign In
          </Link>
          <div className="text-center py-2 rounded-full bg-[#E31828] text-white text-xs font-bold shadow-xs">
            Register
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === "done" ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-[#101827]">
              Email Verified &amp; Registered!
            </h2>
            <p className="text-xs text-slate-600">Your Candidate ID:</p>
            <div className="inline-block px-5 py-2.5 rounded-2xl bg-[#101827] text-white font-mono text-lg font-bold tracking-wider">
              {createdCode}
            </div>
            <p className="text-xs text-slate-500">Redirecting...</p>
          </div>
        ) : step === "otp" ? (
          <form onSubmit={handleVerifyAndRegister} className="space-y-4">
            {emailSentMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
                <p className="font-semibold">{emailSentMsg}</p>
                {devOtpPreview && (
                  <p className="pt-1">
                    Preview OTP:{" "}
                    <span className="font-mono font-extrabold text-sm text-[#101827]">
                      {devOtpPreview}
                    </span>
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#101827] mb-1.5">
                Enter 6-Digit Email OTP *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit OTP"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-base font-mono tracking-widest focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {loading ? "Verifying & Creating Account..." : "Verify OTP & Register"}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setOtp("");
                }}
                className="font-semibold text-slate-600 hover:text-[#101827] cursor-pointer"
              >
                &larr; Edit Registration Details
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={requestAndSendOtp}
                className="inline-flex items-center gap-1 font-bold text-[#E31828] disabled:text-slate-400 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSendOtpSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#101827] mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Enter your full legal name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) =>
                      setForm({ ...form, mobile: e.target.value })
                    }
                    placeholder="10-digit mobile"
                    className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  State *
                </label>
                <select
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  City *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Balasore / Guwahati"
                    className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Min 6 chars"
                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-3 text-slate-400 cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                    placeholder="Re-enter"
                    className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer mt-2"
            >
              {loading ? "Sending Email OTP..." : "Send Email OTP & Continue"}
            </button>
          </form>
        )}

        <div className="p-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-[11px] text-slate-600 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#E31828] shrink-0" />
          <span>
            Email OTP verification powered by{" "}
            <strong className="text-[#101827]">EmailJS</strong>. Every verified
            candidate gets a unique{" "}
            <strong className="font-mono">SMC-CAND</strong> ID.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center text-sm text-slate-500">
          Loading registration...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
