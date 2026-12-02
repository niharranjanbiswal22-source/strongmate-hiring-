import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, formatDate } from "@/lib/utils";
import {
  MapPin,
  Clock,
  GraduationCap,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  FileText,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const job = await prisma.jobPosition.findUnique({
    where: { slug },
    include: {
      examConfig: {
        include: {
          questions: { where: { isActive: true }, select: { part: true, marks: true } },
        },
      },
      assignmentConfig: true,
    },
  });

  if (!job || !job.isActive) {
    notFound();
  }

  const responsibilities = safeJsonParse<string[]>(job.responsibilities, []);
  const requirements = safeJsonParse<string[]>(job.requirements, []);
  const rubric = safeJsonParse<
    Array<{ title: string; maxMarks: number; description: string }>
  >(job.assignmentConfig?.rubricJson, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      <section className="bg-[#101827] text-white py-12 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/careers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Open Positions
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#E31828] text-white">
              {job.department}
            </span>
            {job.preference && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-white">
                {job.preference}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{job.title}</h1>
          <p className="text-slate-300 max-w-3xl text-sm sm:text-base leading-relaxed">
            {job.summary}
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-1 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E31828]" /> Location
            </p>
            <p className="font-bold text-[#101827] text-sm mt-1">
              {job.locations}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E31828]" /> Experience
            </p>
            <p className="font-bold text-[#101827] text-sm mt-1">
              {job.experience}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#E31828]" /> Qualification
            </p>
            <p className="font-bold text-[#101827] text-sm mt-1">
              {job.qualification}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#E31828]" /> Deadline
            </p>
            <p className="font-bold text-[#101827] text-sm mt-1">
              {formatDate(job.deadline)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-extrabold text-[#101827] mb-4">
              Responsibilities
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {responsibilities.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-extrabold text-[#101827] mb-4">
              Requirements &amp; Skills
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {requirements.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#101827] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Assessment Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#E31828] font-bold text-sm">
              <ClipboardCheck className="w-5 h-5" />
              Stage 1: Online Examination (20 Marks)
            </div>
            <p className="text-sm text-slate-600">
              Duration:{" "}
              <strong>{job.examConfig?.durationMinutes ?? 30} minutes</strong>
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              {(() => {
                const qs = job.examConfig?.questions || [];
                const partA = qs.filter((q) => q.part === "PART_A_MCQ");
                const partB = qs.filter((q) => q.part === "PART_B_SHORT");
                const partC = qs.filter((q) => q.part === "PART_C_PRACTICAL");
                return (
                  <>
                    {partA.length > 0 && (
                      <li>
                        Part A: {partA.length} Reasoning &amp; Aptitude MCQs (
                        {partA.reduce((s, q) => s + q.marks, 0)} marks)
                      </li>
                    )}
                    {partB.length > 0 && (
                      <li>
                        Part B: {partB.length} Short Answer Questions (
                        {partB.reduce((s, q) => s + q.marks, 0)} marks)
                      </li>
                    )}
                    {partC.length > 0 && (
                      <li>
                        Part C: {partC.length} Practical / Situational Question (
                        {partC.reduce((s, q) => s + q.marks, 0)} marks)
                      </li>
                    )}
                  </>
                );
              })()}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#101827] font-bold text-sm">
              <FileText className="w-5 h-5 text-[#E31828]" />
              Stage 2: Practical Assignment (20 Marks)
            </div>
            <p className="text-sm font-semibold text-[#101827]">
              {job.assignmentConfig?.title}
            </p>
            {rubric.length > 0 && (
              <ul className="text-xs text-slate-600 space-y-1">
                {rubric.map((r, idx) => (
                  <li key={idx}>
                    &bull; {r.title}: <strong>{r.maxMarks} marks</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-[#101827] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">
              Apply for {job.title}
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              Register or sign in to submit your application and unlock your
              online exam &amp; practical assignment.
            </p>
          </div>
          <Link
            href={`/apply?position=${job.id}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white font-semibold text-sm transition-colors shrink-0"
          >
            Proceed to Application <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
