import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { COMPANY_INFO } from "@/lib/company-data";
import { safeJsonParse, formatDate } from "@/lib/utils";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Award,
  MapPin,
  Clock,
  GraduationCap,
  Shield,
  TrendingUp,
  Users,
  FlaskConical,
  Phone,
  Mail,
  Building2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const jobs = await prisma.jobPosition.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const recruitmentSteps = [
    {
      step: "01",
      title: "Register & Apply",
      desc: "Create your candidate account to receive a unique SMC Candidate ID and submit your detailed application with resume.",
      icon: FileText,
    },
    {
      step: "02",
      title: "Online Examination (20 Marks)",
      desc: "Complete a timed 30-minute, position-specific online assessment covering MCQs, short answers, and practical scenarios.",
      icon: ClipboardCheck,
    },
    {
      step: "03",
      title: "Practical Assignment (20 Marks)",
      desc: "Receive and upload a role-tailored practical assignment evaluated by Strongmate domain leads.",
      icon: Briefcase,
    },
    {
      step: "04",
      title: "Review, Interview & Selection",
      desc: "Track your evaluation status, published marks (40 Marks total), and HR interview updates in real time.",
      icon: Award,
    },
  ];

  const whyWorkWithUs = [
    {
      title: "Nationwide Market Expansion",
      desc: "Be part of an expanding construction chemical & Qlumate waterproofing footprint across Odisha, Assam, Madhya Pradesh, Andhra Pradesh, Uttar Pradesh, and Bihar.",
      icon: TrendingUp,
    },
    {
      title: "Applied R&D & Product Quality",
      desc: "Work alongside technical product research units focused on high-standard waterproofing, thermal coatings, and building care solutions.",
      icon: FlaskConical,
    },
    {
      title: "Transparent Merit-First Hiring",
      desc: "Structured online assessments and practical assignments ensure every candidate is evaluated fairly on real role readiness.",
      icon: Shield,
    },
    {
      title: "Collaborative Growth Culture",
      desc: "Work directly with field leadership, dealers, architects, contractors, and digital teams building long-term industry value.",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative bg-[#101827] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/images/hero-engineering.jpg"
            alt="Strongmate Chemicals Engineering and Business Team"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-[#101827]/80" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-3 bg-white rounded-xl px-4 py-2 shadow-md">
                <Image
                  src="/images/strongmate-logo.webp"
                  alt="Strongmate"
                  width={130}
                  height={32}
                  className="h-6 sm:h-7 w-auto object-contain"
                />
                <span className="h-5 w-px bg-slate-300" />
                <Image
                  src="/images/qlumate-logo.webp"
                  alt="Qlumate"
                  width={110}
                  height={32}
                  className="h-6 sm:h-7 w-auto object-contain"
                />
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide text-slate-200 ml-0 sm:ml-3">
                <span className="w-2 h-2 rounded-full bg-[#E31828]" />
                CAREERS AT STRONGMATE CHEMICALS PVT. LTD.
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                BUILD YOUR CAREER WITH{" "}
                <span className="text-[#E31828]">STRONGMATE</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Join our growing team and become part of an organisation driving
                innovation in construction chemicals, waterproofing and building
                solutions.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/careers"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white font-semibold text-sm transition-all shadow-lg"
                >
                  Explore Opportunities
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/apply"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#101827] hover:bg-slate-100 font-semibold text-sm transition-all"
                >
                  Apply Now
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all"
                >
                  Candidate Login
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="glass-dark rounded-2xl p-6 space-y-5 shadow-2xl">
                <div className="relative h-52 rounded-xl overflow-hidden border border-white/10">
                  <Image
                    src="/images/hero-engineering.jpg"
                    alt="Strongmate Corporate Team"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <p className="text-2xl font-extrabold text-white">
                      {jobs.length}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Active Open Roles
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <p className="text-2xl font-extrabold text-[#E31828]">
                      40 Marks
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Exam + Practical Eval
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Structured digital hiring across India: register once, submit
                  your application, complete your 20-mark online examination &amp;
                  20-mark practical assignment, and track results online.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPANY INTRODUCTION */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                About Strongmate &amp; Qlumate
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827] leading-snug">
                Engineering Durable Protection for Modern Construction
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {COMPANY_INFO.intro}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {COMPANY_INFO.mission}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101827] text-white text-sm font-semibold hover:bg-[#1e293b] transition-colors"
                >
                  Read Company Profile
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={COMPANY_INFO.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-[#101827] text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  strongmatechemicals.com
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-88 rounded-2xl overflow-hidden shadow-md border border-slate-200">
                <Image
                  src="/images/rd-laboratory.jpg"
                  alt="Strongmate Chemicals R&D and Quality Testing Laboratory"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 glass-panel rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#E31828]">
                    Product Research &amp; Manufacturing
                  </p>
                  <p className="text-sm font-semibold text-[#101827] mt-0.5">
                    Corporate Office: Bhubaneswar | Manufacturing Units:
                    Balasore (Odisha) &amp; Udaipur (Rajasthan)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAREER OPPORTUNITIES */}
      <section className="py-16 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                Open Vacancies
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-1">
                Current Career Opportunities
              </h2>
            </div>
            <Link
              href="/careers"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E31828] hover:underline"
            >
              View All Job Details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => {
              const responsibilities = safeJsonParse<string[]>(
                job.responsibilities,
                []
              );
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-red-50 text-[#E31828]">
                          {job.department}
                        </span>
                        <h3 className="text-xl font-bold text-[#101827] mt-2.5">
                          {job.title}
                        </h3>
                      </div>
                      {job.preference && (
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 shrink-0">
                          {job.preference}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {job.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-700">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                        <span>{job.locations}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Clock className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                        <span>Exp: {job.experience}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <GraduationCap className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                        <span>{job.qualification}</span>
                      </div>
                    </div>

                    {responsibilities.length > 0 && (
                      <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                        {responsibilities.slice(0, 3).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#E31828] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Deadline: {formatDate(job.deadline)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/careers/${job.slug}`}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#101827] hover:bg-slate-50 transition-colors"
                      >
                        Details
                      </Link>
                      <Link
                        href={`/apply?position=${job.id}`}
                        className="px-4 py-2 rounded-lg bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-semibold transition-colors"
                      >
                        Apply Now
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY WORK WITH US */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              Culture &amp; Purpose
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-1">
              Why Work With Strongmate?
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Build a meaningful career across sales, leadership, customer care,
              and technology while solving real construction challenges.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyWorkWithUs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 hover:border-[#E31828]/40 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#101827] text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#E31828]" />
                  </div>
                  <h3 className="font-bold text-[#101827] text-base">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECRUITMENT PROCESS */}
      <section className="py-16 bg-[#101827] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              4-Stage Selection Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Transparent Recruitment Process
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Every stage is tracked directly from your personal Candidate
              Dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recruitmentSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="glass-dark rounded-2xl p-6 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold tracking-widest text-[#E31828] uppercase">
                      Stage {s.step}
                    </span>
                    <Icon className="w-5 h-5 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{s.title}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMPANY & CONTACT INFORMATION */}
      <section className="py-16 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                Company &amp; HR Desk
              </span>
              <h2 className="text-2xl font-extrabold text-[#101827]">
                Connect With Strongmate Chemicals Pvt. Ltd.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Have questions regarding vacancies, examination schedules, or
                regional assignments? Reach out to our corporate office during
                operating hours.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-[#E31828] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101827]">Corporate Office</p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      {COMPANY_INFO.corporateOffice.address}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E31828] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101827]">
                      Balasore Manufacturing Unit
                    </p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      {COMPANY_INFO.manufacturingUnits[0].address}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E31828] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101827]">Helpline</p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      {COMPANY_INFO.contact.phones.join(" / ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#E31828] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101827]">Email &amp; Hours</p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      {COMPANY_INFO.contact.email}
                      <br />
                      {COMPANY_INFO.contact.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#101827] text-white rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold">Ready to Apply?</h3>
              <p className="text-sm text-slate-300">
                Create your candidate account to receive your official{" "}
                <span className="font-mono text-white">SMC-CAND</span> ID and
                start your application today.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/register"
                  className="flex-1 text-center px-4 py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold transition-colors"
                >
                  Create Candidate Account
                </Link>
                <Link
                  href="/login"
                  className="flex-1 text-center px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
                >
                  Candidate Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
