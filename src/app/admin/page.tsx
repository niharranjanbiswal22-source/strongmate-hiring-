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
  ArrowRight,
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
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Loading Recruitment Analytics...
        </div>
      </AdminShell>
    );
  }

  if (!data) return null;

  const s = data.stats;
  const maxPosCount = Math.max(1, ...data.byPosition.map((p) => p.count));

  const kpiCards = [
    {
      label: "Registered Candidates",
      value: s.totalCandidates,
      icon: Users,
      accent: "text-[#101827]",
    },
    {
      label: "Total Applications",
      value: s.totalApplications,
      icon: Briefcase,
      accent: "text-[#E31828]",
    },
    {
      label: "Applications Today",
      value: s.applicationsToday,
      icon: CalendarCheck,
      accent: "text-blue-600",
    },
    {
      label: "Exams Completed",
      value: s.examsCompleted,
      icon: ClipboardCheck,
      accent: "text-emerald-600",
    },
    {
      label: "Exams Pending",
      value: s.examsPending,
      icon: Clock,
      accent: "text-amber-600",
    },
    {
      label: "Assignments Submitted",
      value: s.assignmentsSubmitted,
      icon: FileText,
      accent: "text-indigo-600",
    },
    {
      label: "Assignments Pending",
      value: s.assignmentsPending,
      icon: Clock,
      accent: "text-amber-600",
    },
    {
      label: "Shortlisted",
      value: s.shortlistedCount,
      icon: Award,
      accent: "text-blue-700",
    },
    {
      label: "Selected Candidates",
      value: s.selectedCount,
      icon: UserCheck,
      accent: "text-emerald-700",
    },
    {
      label: "Rejected Candidates",
      value: s.rejectedCount,
      icon: UserX,
      accent: "text-red-700",
    },
  ];

  return (
    <AdminShell adminName={data.admin.name}>
      <div className="space-y-8">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              Strongmate Recruitment Analytics
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-0.5">
              Super Admin Overview
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/candidates"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-semibold transition-colors"
            >
              Manage Candidates &amp; Grade <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    {card.label}
                  </span>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
                <p className={`text-2xl sm:text-3xl font-extrabold mt-2 ${card.accent}`}>
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Candidates by Position Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#101827]">
              Applications by Position
            </h2>
            <div className="space-y-4">
              {data.byPosition.map((pos) => {
                const pct = Math.round((pos.count / maxPosCount) * 100);
                return (
                  <div key={pos.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#101827] truncate pr-4">
                        {pos.title}
                      </span>
                      <span className="font-mono font-bold text-[#E31828]">
                        {pos.count}
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#101827] transition-all"
                        style={{ width: `${Math.max(pct, pos.count > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pipeline Status Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#101827]">
              Recruitment Pipeline Distribution
            </h2>
            {data.byStatus.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No applications submitted yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.byStatus.map((item) => (
                  <div
                    key={item.status}
                    className="p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200 flex items-center justify-between"
                  >
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getStatusBadgeStyle(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                    <span className="text-lg font-extrabold text-[#101827]">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Applications Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#101827]">
              Recent Applications
            </h2>
            <Link
              href="/admin/candidates"
              className="text-xs font-bold text-[#E31828] hover:underline"
            >
              View All Candidates &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F6F9] text-xs font-bold uppercase text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Application #</th>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">Exam</th>
                  <th className="px-5 py-3.5">Assignment</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentApplications.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No applications recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.recentApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#101827]">
                        {app.applicationNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#101827]">
                          {app.candidate.fullName}
                        </p>
                        <p className="text-xs font-mono text-slate-500">
                          {app.candidate.candidateCode}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {app.position.title}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {app.examAttempt?.status === "SUBMITTED" ? (
                          <span className="text-emerald-700 font-semibold">
                            Completed
                          </span>
                        ) : app.examAttempt?.status === "IN_PROGRESS" ? (
                          <span className="text-amber-600 font-semibold">
                            In Progress
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {app.assignmentSubmission ? (
                          <span className="text-emerald-700 font-semibold">
                            Submitted
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadgeStyle(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDateTime(app.submittedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/evaluations/${app.id}`}
                          className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#101827] text-white text-xs font-semibold hover:bg-[#1e293b]"
                        >
                          Evaluate
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
