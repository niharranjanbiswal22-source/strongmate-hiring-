"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push(redirectTarget);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-[2rem] border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-6">
        {/* Top App Bar */}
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
          <Link
            href="/admin/login"
            title="Admin Login"
            className="w-8 h-8 rounded-full bg-[#F4F6F9] hover:bg-slate-200/70 flex items-center justify-center text-slate-600"
          >
            <ShieldCheck className="w-4 h-4 text-[#E31828]" />
          </Link>
        </div>

        {/* Center Logo Emblem + Welcome */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-[#101827] shadow-md mx-auto flex items-center justify-center p-2 border border-slate-200">
            <Image
              src="/images/strongmate-logo.webp"
              alt="Strongmate"
              width={56}
              height={24}
              className="w-full h-auto object-contain bg-white rounded px-1 py-0.5"
            />
          </div>
          <h1 className="text-2xl font-extrabold text-[#101827] tracking-tight pt-1">
            Welcome Back
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto">
            Sign in with your Email or Mobile Number to manage your Strongmate
            applications &amp; exams.
          </p>
        </div>

        {/* Segmented Pill Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F6FA] border border-slate-200/80">
          <div className="text-center py-2 rounded-full bg-[#E31828] text-white text-xs font-bold shadow-xs">
            Sign In
          </div>
          <Link
            href={`/register?redirect=${encodeURIComponent(redirectTarget)}`}
            className="text-center py-2 rounded-full text-xs font-bold text-slate-600 hover:text-[#101827] transition-colors"
          >
            Register
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#101827] mb-1.5">
              Email Address or Mobile Number
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9876543210"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm text-[#101827] focus:outline-none focus:bg-white focus:border-[#E31828]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#101827] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm text-[#101827] focus:outline-none focus:bg-white focus:border-[#E31828]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Toggle Password Visibility"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="flex justify-end mt-1.5">
              <Link
                href="/forgot-password"
                className="text-xs font-bold text-[#E31828] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#101827] hover:bg-[#1e293b] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Bottom Info Pill Card */}
        <div className="p-3.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-[11px] text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
          <div>
            <p>
              Your applications, resume &amp; exam records are protected under
              Strongmate Chemicals Pvt. Ltd. recruitment privacy standards.
            </p>
            <p className="mt-1 text-slate-500">
              Demo: <span className="font-mono">candidate@strongmatechemicals.com</span> /{" "}
              <span className="font-mono">Candidate@2026</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center text-sm text-slate-500">
          Loading login...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
