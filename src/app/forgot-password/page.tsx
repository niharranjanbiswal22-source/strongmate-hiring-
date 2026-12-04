"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import emailjs from "@emailjs/browser";
import {
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";

const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";

const isEmailJsConfigured = Boolean(
  EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY
);

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [identifier, setIdentifier] = useState("");
  const [targetEmail, setTargetEmail] = useState("");
  const [code, setCode] = useState("");
  const [fallbackCodePreview, setFallbackCodePreview] = useState("");
  const [emailStatusMsg, setEmailStatusMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  async function sendResetEmailCode() {
    setError("");
    setEmailStatusMsg("");
    setFallbackCodePreview("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to find account.");
        return;
      }

      setTargetEmail(data.email);

      const serviceId = data.emailJs?.serviceId || EMAILJS_SERVICE_ID;
      const templateId = data.emailJs?.templateId || EMAILJS_TEMPLATE_ID;
      const publicKey = data.emailJs?.publicKey || EMAILJS_PUBLIC_KEY;

      if (serviceId && templateId && publicKey) {
        await emailjs.send(
          serviceId,
          templateId,
          {
            to_name: data.fullName || "Candidate",
            name: data.fullName || "Candidate",
            to_email: data.email,
            email: data.email,
            otp: data.verificationCode,
            otp_code: data.verificationCode,
            passcode: data.verificationCode,
            company_name: "Strongmate Chemicals Pvt. Ltd.",
          },
          { publicKey }
        );
        setEmailStatusMsg(
          `Verification code has been sent to ${data.email}. Please check your inbox (and spam folder).`
        );
      } else {
        setFallbackCodePreview(data.verificationCode || "");
        setEmailStatusMsg(
          "EmailJS is not configured in .env; showing fallback code for local testing."
        );
      }

      setResendCooldown(60);
      setStep("reset");
    } catch (err) {
      console.error("Forgot password EmailJS error:", err);
      setError("Failed to send verification email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    await sendResetEmailCode();
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          code,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setStep("done");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-[2rem] border border-slate-200/80 p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-slate-200/70 text-xs font-semibold text-[#101827] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Login
          </Link>
          <Image
            src="/images/strongmate-logo.webp"
            alt="Strongmate"
            width={110}
            height={28}
            className="h-5.5 w-auto object-contain"
          />
          <span className="px-2.5 py-1 rounded-full bg-red-50 text-[#E31828] text-[10px] font-extrabold uppercase">
            Email OTP
          </span>
        </div>

        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#E31828] mx-auto flex items-center justify-center">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#101827] tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs text-slate-500">
            {step === "request"
              ? "Enter your registered Email or Mobile to receive a 6-digit OTP in your email."
              : step === "reset"
              ? `Enter the 6-digit code sent to ${targetEmail || "your email"}`
              : "Password updated successfully."}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === "request" && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#101827] mb-1.5">
                Registered Email or Mobile Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {loading ? "Sending Email Code..." : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            {emailStatusMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
                <p className="font-semibold">{emailStatusMsg}</p>
                {fallbackCodePreview && (
                  <p className="pt-1 font-mono font-bold text-sm">
                    Fallback Code: {fallbackCodePreview}
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#101827] mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit code from email"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm font-mono tracking-widest focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101827] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-3.5 text-slate-400 cursor-pointer"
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
              <label className="block text-xs font-bold text-[#101827] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#101827] hover:bg-[#1e293b] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setStep("request")}
                className="font-semibold text-slate-600 hover:text-[#101827] cursor-pointer"
              >
                &larr; Change Email/Mobile
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={sendResetEmailCode}
                className="inline-flex items-center gap-1 font-bold text-[#E31828] disabled:text-slate-400 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend Code"}
              </button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-[#101827]">
              Password Updated
            </h2>
            <p className="text-xs text-slate-600">
              Your password has been reset successfully.
            </p>
            <Link
              href="/login"
              className="inline-block px-7 py-3 rounded-full bg-[#E31828] text-white font-bold text-sm shadow-md"
            >
              Proceed to Candidate Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
