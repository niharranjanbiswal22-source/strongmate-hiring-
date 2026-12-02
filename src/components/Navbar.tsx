"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck, ArrowRight } from "lucide-react";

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
    { href: "/about", label: "About" },
    { href: "/careers", label: "Careers" },
    { href: "/apply", label: "Apply Now" },
    { href: "/#process", label: "Selection Process" },
    { href: "/#contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-17 flex items-center justify-between gap-4">
        {/* Brand Logos (Verbatim) */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/images/strongmate-logo.webp"
            alt="Strongmate Chemicals"
            width={150}
            height={38}
            className="h-7 sm:h-8 w-auto object-contain"
            priority
          />
          <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
          <Image
            src="/images/qlumate-logo.webp"
            alt="Qlumate Waterproofing Solutions"
            width={115}
            height={34}
            className="hidden sm:block h-6.5 w-auto object-contain"
            priority
          />
        </Link>

        {/* Centered Pill Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#E31828] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#101827] hover:bg-slate-100/80"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/admin/login"
            title="HR / Super Admin Portal"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#E31828] hover:border-slate-300 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>

          {candidate ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#101827] text-white text-xs font-bold hover:bg-[#1e293b] transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#E31828]" />
                <span>Dashboard</span>
                <span className="bg-white/15 px-1.5 py-0.5 rounded font-mono text-[10px]">
                  {candidate.candidateCode}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-[#101827] text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                Candidate Login
              </Link>
              <Link
                href="/apply"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-bold uppercase tracking-wide transition-colors shadow-xs"
              >
                Apply Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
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
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 rounded-lg text-sm font-semibold text-[#101827] hover:bg-slate-50"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            {candidate ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#101827] text-white text-sm font-semibold"
                >
                  Dashboard ({candidate.candidateCode})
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
                  Register &amp; Apply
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
