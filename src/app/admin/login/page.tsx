"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, AlertCircle, Lock, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid administrator credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#101827] flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Public Recruitment Website
        </Link>

        <div className="bg-white rounded-2xl p-7 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E31828]">
                <ShieldCheck className="w-4 h-4" />
                Restricted Access
              </div>
              <h1 className="text-2xl font-extrabold text-[#101827] mt-1">
                HR &amp; Super Admin Login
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

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@strongmatechemicals.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#E31828]/25 focus:border-[#E31828]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#E31828]/25 focus:border-[#E31828]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#101827] hover:bg-[#1e293b] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#E31828]" />
              {loading ? "Authenticating..." : "Access Admin Dashboard"}
            </button>

            <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
              Default Admin:{" "}
              <span className="font-mono text-slate-700">
                admin@strongmatechemicals.com
              </span>{" "}
              / <span className="font-mono text-slate-700">Strongmate@2026</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
