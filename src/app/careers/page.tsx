import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, formatDate } from "@/lib/utils";
import {
  MapPin,
  Clock,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  ClipboardCheck,
  FileText,
  Calendar,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const jobs = await prisma.jobPosition.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      examConfig: { select: { durationMinutes: true, totalMarks: true } },
      assignmentConfig: { select: { maxMarks: true } },
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      <section className="bg-[#101827] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
            Strongmate Chemicals Pvt. Ltd.
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
            Careers &amp; Open Positions
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            Explore active vacancies across customer support, field sales,
            business development, and software engineering. Each position
            includes a dedicated 20-mark online examination and 20-mark
            practical assignment.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 flex-1 w-full">
        {jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-bold text-[#101827]">
              No active vacancies right now
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Please check back soon for upcoming opportunities.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job, index) => {
              const responsibilities = safeJsonParse<string[]>(
                job.responsibilities,
                []
              );
              const requirements = safeJsonParse<string[]>(
                job.requirements,
                []
              );

              return (
                <article
                  key={job.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-slate-100">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-red-50 text-[#E31828]">
                          Position {index + 1} &bull; {job.department}
                        </span>
                        {job.preference && (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            {job.preference}
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl font-extrabold text-[#101827]">
                        {job.title}
                      </h2>
                      <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                        {job.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
                      <Link
                        href={`/careers/${job.slug}`}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#101827] hover:bg-slate-50 transition-colors"
                      >
                        Full Details
                      </Link>
                      <Link
                        href={`/apply?position=${job.id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold transition-colors shadow-xs"
                      >
                        Apply Now <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Metadata Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-slate-100 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#E31828] shrink-0 mt-1" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Location
                        </p>
                        <p className="font-semibold text-[#101827]">
                          {job.locations}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#E31828] shrink-0 mt-1" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Experience
                        </p>
                        <p className="font-semibold text-[#101827]">
                          {job.experience}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <GraduationCap className="w-4 h-4 text-[#E31828] shrink-0 mt-1" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Qualification
                        </p>
                        <p className="font-semibold text-[#101827]">
                          {job.qualification}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Calendar className="w-4 h-4 text-[#E31828] shrink-0 mt-1" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Application Deadline
                        </p>
                        <p className="font-semibold text-[#101827]">
                          {formatDate(job.deadline)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Responsibilities & Requirements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                    <div>
                      <h3 className="text-sm font-bold text-[#101827] uppercase tracking-wider mb-3">
                        Key Responsibilities
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-600">
                        {responsibilities.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#101827] uppercase tracking-wider mb-3">
                        Requirements &amp; Skills
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-600">
                        {requirements.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#101827] shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#101827]">
                        <span className="inline-flex items-center gap-1.5">
                          <ClipboardCheck className="w-4 h-4 text-[#E31828]" />
                          Online Exam: {job.examConfig?.totalMarks ?? 20} Marks (
                          {job.examConfig?.durationMinutes ?? 30} min)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-[#E31828]" />
                          Practical Assignment:{" "}
                          {job.assignmentConfig?.maxMarks ?? 20} Marks
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
