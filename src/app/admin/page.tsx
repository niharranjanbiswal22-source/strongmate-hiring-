"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { formatDateTime, getStatusBadgeStyle } from "@/lib/utils";
import {
  Users,
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Award,
  UserCheck,
  UserX,
  Clock,
  Search,
  ChevronRight,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

interface OverviewData {
  admin: { name: string; email: string; role: string };
  stats: {
    totalCandidates: number;
    totalApplications: number;
    applicationsToday: number;
    examsCompleted: number;
    examsPending: number;
    assignmentsSubmitted: number;
    assignmentsPending: number;
    shortlistedCount: number;
    selectedCount: number;
    rejectedCount: number;
  };
  byPosition: Array<{ id: string; title: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
  recentApplications: Array<{
    id: string;
    applicationNumber: string;
    status: string;
    submittedAt: string;
    candidate: { candidateCode: string; fullName: string };
    position: { title: string };
    examAttempt: { status: string } | null;
    assignmentSubmission: { id: string } | null;
  }>;
}

export default function AdminOverviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<OverviewData | null>(null);
  const [quickSearch, setQuickSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const json = await res.json();
        setData(json);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <AdminShell>
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Loading Admin Command Hub...
        </div>
      </AdminShell>
    );
  }

  if (!data) return null;

  const s = data.stats;
  const examCompletionPct =
    s.totalApplications > 0
      ? Math.round((s.examsCompleted / s.totalApplications) * 100)
      : 0;

  const adminTools = [
    { label: "Candidates", href: "/admin/candidates", icon: Users, bg: "bg-[#E31828]" },
    { label: "Exam Banks", href: "/admin/exams", icon: ClipboardCheck, bg: "bg-indigo-500" },
    { label: "Assignments", href: "/admin/assignments", icon: FileText, bg: "bg-sky-500" },
    { label: "Positions", href: "/admin/jobs", icon: Briefcase, bg: "bg-emerald-500" },
    { label: "Shortlisted", href: "/admin/candidates", icon: Award, bg: "bg-amber-500" },
    { label: "Selected", href: "/admin/candidates", icon: UserCheck, bg: "bg-violet-500" },
    { label: "Today Apps", href: "/admin/candidates", icon: CalendarCheck, bg: "bg-rose-500" },
    { label: "Public Site", href: "/", icon: ExternalLink, bg: "bg-[#101827]" },
  ];

  const kpiList = [
    { label: "Registered Candidates", value: s.totalCandidates, sub: "Total active accounts", icon: Users, bg: "bg-indigo-500" },
    { label: "Total Applications", value: s.totalApplications, sub: `${s.applicationsToday} submitted today`, icon: Briefcase, bg: "bg-[#E31828]" },
    { label: "Exams Completed", value: s.examsCompleted, sub: `${s.examsPending} pending attempts`, icon: ClipboardCheck, bg: "bg-emerald-500" },
    { label: "Assignments Submitted", value: s.assignmentsSubmitted, sub: `${s.assignmentsPending} pending uploads`, icon: FileText, bg: "bg-sky-500" },
    { label: "Shortlisted Candidates", value: s.shortlistedCount, sub: "Ready for HR interview", icon: Award, bg: "bg-amber-500" },
    { label: "Selected / Rejected", value: `${s.selectedCount} / ${s.rejectedCount}`, sub: "Final HR decisions", icon: s.rejectedCount > 0 ? UserX : Clock, bg: "bg-[#101827]" },
  ];

  return (
    <AdminShell adminName={data.admin.name}>
      <div className="space-y-6">
        {/* Screen 4 Top Hub Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#101827] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-[#E31828]" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {data.admin.name}
                </p>
                <h1 className="text-lg sm:text-2xl font-extrabold text-[#101827] tracking-tight">
                  Recruitment Control. Complete Visibility.
                </h1>
              </div>
            </div>
            <Link
              href="/admin/candidates"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-xs font-bold text-[#101827] shrink-0"
            >
              <Users className="w-3.5 h-3.5 text-[#E31828]" />
              Apps ({s.totalApplications})
            </Link>
          </div>

          {/* Pill Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push(
                quickSearch.trim()
                  ? `/admin/candidates?search=${encodeURIComponent(quickSearch)}`
                  : "/admin/candidates"
              );
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search candidates by name, SMC-CAND ID, or mobile..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
            />
          </form>

          {/* Signature Navy Hero Command Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#101827] via-[#172338] to-[#1e293b] text-white p-6 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base sm:text-lg font-extrabold">
                  Strongmate Hiring Pipeline
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {s.totalCandidates} Registered Candidates &bull;{" "}
                  {data.byPosition.length} Active Positions
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-white/15 border border-white/15 text-xs font-bold">
                {s.applicationsToday} Today
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E31828] transition-all"
                  style={{ width: `${Math.max(examCompletionPct, 8)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>
                  {s.examsCompleted} Exams Completed &bull;{" "}
                  {s.assignmentsSubmitted} Assignments Uploaded
                </span>
                <span>{examCompletionPct}% Exam Completion</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Link
                href="/admin/candidates"
                className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-center text-xs font-bold transition-colors"
              >
                Candidates
              </Link>
              <Link
                href="/admin/exams"
                className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-center text-xs font-bold transition-colors"
              >
                Exam Banks
              </Link>
              <Link
                href="/admin/jobs"
                className="py-2.5 px-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-center text-xs font-bold transition-colors"
              >
                Edit Roles
              </Link>
            </div>
          </div>

          {/* Screen 4 Squircle Admin Tools Grid */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#101827]">
                Admin Modules
              </h2>
              <Link
                href="/admin/candidates"
                className="text-xs font-bold text-[#E31828] hover:underline"
              >
                Open full candidate directory
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-3 sm:gap-4">
              {adminTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.label}
                    href={tool.href}
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/70 hover:shadow-md transition-all text-center group"
                  >
                    <div
                      className={`w-11 h-11 rounded-2xl ${tool.bg} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#101827] leading-tight">
                      {tool.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Screen 1 Stacked KPI List Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {kpiList.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-full ${k.bg} text-white flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#101827]">
                      {k.label}
                    </p>
                    <p className="text-xs text-slate-500">{k.sub}</p>
                  </div>
                </div>
                <span className="text-xl font-extrabold text-[#101827]">
                  {k.value}
                </span>
              </div>
            );
          })}
        </div>

        {/* Position Distribution & Recent Applications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#101827]">
              Applications by Position
            </h2>
            <div className="space-y-3.5">
              {data.byPosition.map((pos) => {
                const maxPos = Math.max(1, ...data.byPosition.map((p) => p.count));
                const pct = Math.round((pos.count / maxPos) * 100);
                return (
                  <div key={pos.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#101827] truncate pr-3">
                        {pos.title}
                      </span>
                      <span className="font-mono font-bold text-[#E31828]">
                        {pos.count}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F4F6FA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#101827]"
                        style={{ width: `${Math.max(pct, pos.count > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#101827]">
                Recent Applications
              </h2>
              <Link
                href="/admin/candidates"
                className="text-xs font-bold text-[#E31828] hover:underline"
              >
                See all
              </Link>
            </div>

            {data.recentApplications.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 text-center text-xs text-slate-500">
                No applications submitted yet. Candidates will appear here as
                soon as they apply.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/admin/evaluations/${app.id}`}
                    className="p-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:shadow-md transition-all flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#101827] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                        {app.candidate.fullName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#101827] truncate">
                          {app.candidate.fullName}{" "}
                          <span className="font-mono text-[11px] text-slate-500">
                            ({app.applicationNumber})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {app.position.title} &bull;{" "}
                          {formatDateTime(app.submittedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadgeStyle(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
