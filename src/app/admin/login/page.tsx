"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  AlertCircle,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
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
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-[2rem] border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-6">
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
          <span className="px-2.5 py-1 rounded-full bg-red-50 text-[#E31828] text-[10px] font-extrabold uppercase">
            HR Admin
          </span>
        </div>

        <div className="text-center space-y-2">
          <div className="w-15 h-15 rounded-2xl bg-[#101827] shadow-md mx-auto flex items-center justify-center text-white">
            <ShieldCheck className="w-8 h-8 text-[#E31828]" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#101827] tracking-tight pt-1">
            Super Admin Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto">
            Authorised HR &amp; Administration sign-in for candidate screening,
            exam management &amp; result publishing.
          </p>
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
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@strongmatechemicals.com"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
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
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {loading ? "Authenticating..." : "Sign In to Admin Console"}
          </button>
        </form>

        <div className="p-3.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-[11px] text-slate-600 text-center">
          Default Admin:{" "}
          <span className="font-mono font-semibold text-[#101827]">
            admin@strongmatechemicals.com
          </span>{" "}
          / <span className="font-mono font-semibold text-[#101827]">Strongmate@2026</span>
        </div>
      </div>
    </div>
  );
}
