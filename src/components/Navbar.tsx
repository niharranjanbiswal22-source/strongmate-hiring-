"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, UserCheck, LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";

interface CandidateMini {
  id: string;
  candidateCode: string;
  fullName: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [candidate, setCandidate] = useState<CandidateMini | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { candidate: null }))
      .then((data) => {
        if (active) setCandidate(data.candidate || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCandidate(null);
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Company" },
    { href: "/careers", label: "Careers" },
    { href: "/apply", label: "Apply Now" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Corporate Strip */}
      <div className="bg-[#101827] text-white text-xs py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 text-slate-300">
            <span>Strongmate Chemicals Pvt. Ltd. — Official Recruitment Portal</span>
            <span className="text-slate-500">|</span>
            <span>Helpline: 06744 131973 / +91 6372055688</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://strongmatechemicals.com/"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:text-white transition-colors"
            >
              strongmatechemicals.com
            </a>
            <span className="text-slate-600">|</span>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#E31828]" />
              HR / Admin Portal
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Dual Official Logos Preserved Verbatim */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="bg-white rounded px-1 py-0.5 flex items-center">
            <Image
              src="/images/strongmate-logo.webp"
              alt="Strongmate Chemicals"
              width={168}
              height={42}
              className="h-8 sm:h-9 w-auto object-contain"
              priority
            />
          </div>
          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <Image
              src="/images/qlumate-logo.webp"
              alt="Qlumate Waterproofing Solutions"
              width={120}
              height={38}
              className="h-7 sm:h-8 w-auto object-contain"
              priority
            />
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#E31828] bg-red-50/70"
                    : "text-[#101827] hover:text-[#E31828] hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {candidate ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#101827] text-white text-sm font-semibold hover:bg-[#1e293b] transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-[#E31828]" />
                <span>Dashboard</span>
                <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded font-mono">
                  {candidate.candidateCode}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-[#101827] text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-[#E31828]" />
                Candidate Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#E31828] text-white text-sm font-semibold hover:bg-[#c81422] transition-colors shadow-xs"
              >
                Register Now
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#101827]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#101827] hover:bg-slate-50"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
            {candidate ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#101827] text-white text-sm font-semibold"
                >
                  Candidate Dashboard ({candidate.candidateCode})
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-[#101827]"
                >
                  Candidate Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#E31828] text-white text-sm font-semibold"
                >
                  Register Now
                </Link>
              </>
            )}
            <Link
              href="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              HR / Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
