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
    { href: "/admin", label: "Overview Hub", icon: LayoutDashboard },
    { href: "/admin/candidates", label: "Candidates & Grades", icon: Users },
    { href: "/admin/jobs", label: "Job Positions", icon: Briefcase },
    { href: "/admin/exams", label: "Reasoning Exams", icon: ClipboardCheck },
    { href: "/admin/assignments", label: "Assignments (20m)", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4F7FC]">
      {/* Clean Light App Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col bg-white border-r border-slate-200/80 shrink-0">
        <div className="p-5 border-b border-slate-100 space-y-3">
          <Link href="/admin" className="flex items-center justify-center">
            <Image
              src="/images/strongmate-logo.webp"
              alt="Strongmate"
              width={150}
              height={36}
              className="h-7 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-[11px] font-extrabold uppercase tracking-wider text-[#E31828]">
            <ShieldCheck className="w-3.5 h-3.5" />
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
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                  active
                    ? "bg-[#101827] text-white shadow-sm"
                    : "text-slate-600 hover:bg-[#F4F6FA] hover:text-[#101827]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#E31828]" : "text-slate-500"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] text-xs">
            <p className="text-slate-500">Signed in as</p>
            <p className="font-bold text-[#101827] truncate">{adminName}</p>
          </div>
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-[#F4F6FA] hover:text-[#101827] transition-colors"
          >
            <span>Public Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#E31828] hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top App Bar */}
        <header className="lg:hidden bg-white px-4 h-16 flex items-center justify-between border-b border-slate-200 sticky top-0 z-40">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/strongmate-logo.webp"
              alt="Strongmate"
              width={115}
              height={28}
              className="h-6 w-auto object-contain"
            />
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#E31828] text-[10px] font-extrabold uppercase">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="w-9 h-9 rounded-full bg-[#F4F6FA] flex items-center justify-center text-slate-600"
              title="Public Site"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-9 h-9 rounded-full bg-[#F4F6FA] flex items-center justify-center text-[#101827]"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {sidebarOpen && (
          <div className="lg:hidden bg-white px-4 py-4 space-y-1.5 border-b border-slate-200 shadow-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold text-[#101827] hover:bg-[#F4F6FA]"
                >
                  <Icon className="w-4 h-4 text-[#E31828]" />
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold text-[#E31828]"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
