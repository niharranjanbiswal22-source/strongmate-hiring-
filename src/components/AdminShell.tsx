"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  ClipboardCheck,
  FileText,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

export function AdminShell({
  children,
  adminName = "HR Administrator",
}: {
  children: React.ReactNode;
  adminName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navItems = [
    { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
    { href: "/admin/candidates", label: "Candidates & Evaluation", icon: Users },
    { href: "/admin/jobs", label: "Positions & Vacancies", icon: Briefcase },
    { href: "/admin/exams", label: "Exams & Questions", icon: ClipboardCheck },
    { href: "/admin/assignments", label: "Practical Assignments", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col bg-[#101827] text-white shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 space-y-3">
          <div className="bg-white rounded-xl px-3 py-2 flex items-center justify-center">
            <Image
              src="/images/strongmate-logo.webp"
              alt="Strongmate"
              width={150}
              height={36}
              className="h-7 w-auto object-contain"
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#E31828]" />
            <span>Super Admin Console</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#E31828] text-white shadow-xs"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
            <p className="text-slate-400">Signed in as</p>
            <p className="font-bold text-white truncate">{adminName}</p>
          </div>
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <span>Public Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header + Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-[#101827] text-white px-4 h-16 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
          <div className="flex items-center gap-2.5">
            <div className="bg-white rounded px-2 py-1">
              <Image
                src="/images/strongmate-logo.webp"
                alt="Strongmate"
                width={110}
                height={28}
                className="h-5 w-auto object-contain"
              />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Admin
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg bg-white/10"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {sidebarOpen && (
          <div className="lg:hidden bg-[#101827] text-white px-4 py-4 space-y-2 border-b border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  <Icon className="w-4 h-4 text-[#E31828]" />
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-300"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
