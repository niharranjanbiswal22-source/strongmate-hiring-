"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LogIn, AlertCircle, KeyRound } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E31828]">
            Candidate Portal
          </span>
          <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
            Candidate Sign In
          </h1>
        </div>
        <Image
          src="/images/strongmate-logo.webp"
          alt="Strongmate"
          width={110}
          height={28}
          className="h-6 w-auto object-contain"
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Email Address or Mobile Number
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or 9876543210"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#E31828]/25 focus:border-[#E31828]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#E31828] hover:underline inline-flex items-center gap-1"
            >
              <KeyRound className="w-3 h-3" /> Forgot Password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#E31828]/25 focus:border-[#E31828]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#101827] hover:bg-[#1e293b] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4 text-[#E31828]" />
          {loading ? "Signing In..." : "Sign In to Candidate Dashboard"}
        </button>

        <div className="pt-3 border-t border-slate-100 text-center space-y-2">
          <p className="text-sm text-slate-600">
            New candidate?{" "}
            <Link
              href={`/register?redirect=${encodeURIComponent(redirectTarget)}`}
              className="font-bold text-[#E31828] hover:underline"
            >
              Register &amp; Get Candidate ID
            </Link>
          </p>
          <p className="text-xs text-slate-500">
            Demo Candidate: <span className="font-mono">candidate@strongmatechemicals.com</span> / <span className="font-mono">Candidate@2026</span>
          </p>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-500">
              Loading login...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
