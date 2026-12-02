import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CareerAssistantWidget } from "@/components/CareerAssistantWidget";
import { HomeCareersShowcase } from "@/components/HomeCareersShowcase";
import { prisma } from "@/lib/prisma";
import { COMPANY_INFO } from "@/lib/company-data";
import { safeJsonParse } from "@/lib/utils";
import {
  ArrowRight,
  ArrowDown,
  Briefcase,
  ClipboardCheck,
  FileText,
  Award,
  Shield,
  TrendingUp,
  Users,
  FlaskConical,
  Phone,
  Mail,
  Building2,
  MapPin,
  Clock,
  Sparkles,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const jobsRaw = await prisma.jobPosition.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const jobs = jobsRaw.map((j) => ({
    id: j.id,
    slug: j.slug,
    title: j.title,
    department: j.department,
    locations: j.locations,
    experience: j.experience,
    qualification: j.qualification,
    preference: j.preference,
    summary: j.summary,
    responsibilities: safeJsonParse<string[]>(j.responsibilities, []),
    requirements: safeJsonParse<string[]>(j.requirements, []),
    deadline: j.deadline.toISOString(),
  }));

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
      title: "Pan-India Market Expansion",
      desc: "Grow with an expanding construction chemical & Qlumate waterproofing footprint across Odisha, Assam, MP, AP, UP, and Bihar.",
      icon: TrendingUp,
    },
    {
      title: "Applied R&D & Quality",
      desc: "Collaborate with technical product research units focused on waterproofing, thermal coatings, and building care systems.",
      icon: FlaskConical,
    },
    {
      title: "Merit-First Hiring",
      desc: "Structured online assessments and practical assignments ensure every candidate is evaluated fairly on real role readiness.",
      icon: Shield,
    },
    {
      title: "Collaborative Culture",
      desc: "Work directly with field leadership, dealers, architects, contractors, and digital teams building long-term industry value.",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* HERO SECTION (Airy Light Canvas + Concentric Ring Focal Showcase matching reference UI) */}
      <section className="relative bg-gradient-to-b from-[#F4F7FC] via-white to-[#F8FAFC] overflow-hidden border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-semibold text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Actively Hiring Across India &bull; Strongmate Chemicals Pvt. Ltd.</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#101827] leading-[1.12]">
                BUILD YOUR CAREER WITH{" "}
                <span className="text-[#E31828]">STRONGMATE</span>
              </h1>

              <div className="font-mono text-sm sm:text-base font-bold text-[#101827] flex items-center gap-2">
                <span className="text-[#E31828]">&gt;</span>
                <span>Construction Chemicals &bull; Waterproofing &bull; Building Solutions</span>
              </div>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Join our growing team and become part of an organisation driving
                innovation in construction chemicals, waterproofing and building
                solutions.
              </p>

              {/* Verbatim Brand Pills */}
              <div className="inline-flex items-center gap-4 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-2xs">
                <Image
                  src="/images/strongmate-logo.webp"
                  alt="Strongmate Chemicals"
                  width={132}
                  height={34}
                  className="h-6 sm:h-7 w-auto object-contain"
                />
                <span className="h-5 w-px bg-slate-200" />
                <Image
                  src="/images/qlumate-logo.webp"
                  alt="Qlumate Waterproofing Solutions"
                  width={112}
                  height={32}
                  className="h-6 sm:h-7 w-auto object-contain"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/careers"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white font-bold text-sm transition-all shadow-sm"
                >
                  Explore Opportunities
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/apply"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white font-bold text-sm transition-all shadow-sm"
                >
                  Apply Now
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#101827] font-bold text-sm transition-all shadow-2xs"
                >
                  <UserCheck className="w-4 h-4 text-[#E31828]" />
                  Candidate Login
                </Link>
              </div>
            </div>

            {/* Right Concentric Ring Showcase */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center w-72 h-72 sm:w-96 sm:h-96">
                {/* Outer Concentric Rings */}
                <div className="absolute inset-0 rounded-full border border-slate-200/70 bg-white/40" />
                <div className="absolute inset-6 rounded-full border border-slate-200/80 bg-white/60" />
                <div className="absolute inset-12 rounded-full border-4 border-[#E31828]/15 shadow-2xl overflow-hidden bg-white">
                  <Image
                    src="/images/hero-engineering.jpg"
                    alt="Strongmate Chemicals Engineering & Corporate Team"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>

                {/* Floating Stat Badges */}
                <div className="absolute -bottom-1 left-2 sm:left-4 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Open Roles
                  </p>
                  <p className="text-lg font-extrabold text-[#101827]">
                    {jobs.length} Positions
                  </p>
                </div>
                <div className="absolute top-3 -right-1 sm:right-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Merit Score
                  </p>
                  <p className="text-lg font-extrabold text-[#E31828]">
                    40 Marks
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-10">
            <a
              href="#opportunities"
              className="p-2 rounded-full text-slate-400 hover:text-[#E31828] transition-colors"
              aria-label="Scroll to Career Opportunities"
            >
              <ArrowDown className="w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* FILTERABLE CAREERS SHOWCASE (Exact Screenshot 1 Card & Pill Pattern) */}
      <div id="opportunities">
        <HomeCareersShowcase jobs={jobs} />
      </div>

      {/* WHY WORK WITH US + COMPANY INTRODUCTION */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[11px] font-bold uppercase tracking-widest text-[#E31828]">
                <Sparkles className="w-3.5 h-3.5" />
                Company Introduction
              </div>
              <h2 className="text-3xl font-extrabold text-[#101827] tracking-tight">
                Driving Innovation in{" "}
                <span className="text-[#E31828]">Building Protection</span>
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {COMPANY_INFO.intro}
              </p>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {COMPANY_INFO.mission}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101827] text-white text-xs font-bold hover:bg-[#1e293b] transition-colors"
                >
                  About Strongmate &amp; Qlumate <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={COMPANY_INFO.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-[#101827] text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  strongmatechemicals.com
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-84 rounded-3xl overflow-hidden shadow-md border border-slate-200">
                <Image
                  src="/images/rd-laboratory.jpg"
                  alt="Strongmate Chemicals R&D and Quality Laboratory"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 glass-panel rounded-2xl p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E31828]">
                    Manufacturing &amp; R&amp;D Hubs
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#101827] mt-0.5">
                    Bhubaneswar Corporate Office &bull; Balasore (Odisha) &amp;
                    Udaipur (Rajasthan) Plants
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Why Work With Us 4 Cards */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-[11px] font-bold uppercase tracking-widest text-[#101827]">
                Why Work With Us
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-2">
                Built for <span className="text-[#E31828]">Growth</span> &amp;
                Impact
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {whyWorkWithUs.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#E31828]/40 hover:shadow-md transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-[#E31828]" />
                    </div>
                    <h3 className="font-bold text-[#101827] text-base">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RECRUITMENT PROCESS (Clean Airy 4-Step Cards) */}
      <section id="process" className="py-16 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[11px] font-bold uppercase tracking-widest text-[#E31828]">
              Selection Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-2">
              Transparent 4-Stage{" "}
              <span className="text-[#E31828]">Recruitment</span> Process
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {recruitmentSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-lg bg-[#101827] text-white text-[11px] font-bold">
                      STAGE {s.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31828] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-extrabold text-[#101827]">
                    {s.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* OPERATIONS & CONNECT SECTION (Matching bottom cards of Screenshot 2) */}
      <section id="contact" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Presence Card */}
            <div className="lg:col-span-7 bg-[#F8FAFC] rounded-3xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Pan-India Operations
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101827]">
                  Regional Hubs,{" "}
                  <span className="text-[#E31828]">One Mission</span>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                  From our corporate headquarters in Bhubaneswar and
                  manufacturing plants in Balasore &amp; Udaipur to sales
                  territories across India, Strongmate connects talent with
                  real infrastructure impact.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs font-extrabold text-[#101827] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#E31828]" />
                    Corporate Office
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {COMPANY_INFO.corporateOffice.address}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs font-extrabold text-[#101827] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#E31828]" />
                    Balasore Plant
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {COMPANY_INFO.manufacturingUnits[0].address}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Connect & Helpdesk Card */}
            <div className="lg:col-span-5 bg-[#F8FAFC] rounded-3xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="text-lg font-extrabold text-[#101827] uppercase tracking-tight">
                  Connect &amp; <span className="text-[#E31828]">HR Desk</span>
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Direct channels for candidate enquiries, application support,
                  and examination assistance.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold">Helpline</p>
                    <p className="font-bold text-[#101827]">
                      {COMPANY_INFO.contact.phones.join(" / ")}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold">Official Email</p>
                    <p className="font-bold text-[#101827]">
                      {COMPANY_INFO.contact.email}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold">Office Hours</p>
                    <p className="font-bold text-[#101827]">
                      {COMPANY_INFO.contact.hours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5">
                <Link
                  href="/register"
                  className="flex-1 text-center py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-bold transition-colors"
                >
                  Register Account
                </Link>
                <Link
                  href="/login"
                  className="flex-1 text-center py-3 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-bold transition-colors"
                >
                  Candidate Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <CareerAssistantWidget />
    </div>
  );
}
