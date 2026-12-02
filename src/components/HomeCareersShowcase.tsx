"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  PhoneCall,
  TrendingUp,
  Briefcase,
  Code2,
  UserCheck,
  CheckCircle2,
  MapPin,
  Clock,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export interface PublicJobCard {
  id: string;
  slug: string;
  title: string;
  department: string;
  locations: string;
  experience: string;
  qualification: string;
  preference: string | null;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  deadline: string;
}

const FILTER_TABS = [
  { key: "ALL", label: "All Positions" },
  { key: "SUPPORT", label: "Customer Support" },
  { key: "SALES", label: "Field Sales" },
  { key: "BDO", label: "Business Dev" },
  { key: "HR", label: "Human Resources" },
  { key: "TECH", label: "Technology" },
];

function getJobMeta(slug: string) {
  if (slug.includes("telecaller")) {
    return {
      filter: "SUPPORT",
      badge: "BALASORE",
      image: "/images/hero-engineering.jpg",
      icon: PhoneCall,
      accent: "bg-[#E31828]",
    };
  }
  if (slug.includes("sales-officer")) {
    return {
      filter: "SALES",
      badge: "PAN-INDIA",
      image: "/images/rd-laboratory.jpg",
      icon: TrendingUp,
      accent: "bg-[#101827]",
    };
  }
  if (slug.includes("business-development")) {
    return {
      filter: "BDO",
      badge: "NORTH-EAST",
      image: "/images/hero-engineering.jpg",
      icon: Briefcase,
      accent: "bg-[#E31828]",
    };
  }
  if (slug.includes("hr-") || slug.includes("human-resources")) {
    return {
      filter: "HR",
      badge: "HR & TALENT",
      image: "/images/hero-engineering.jpg",
      icon: UserCheck,
      accent: "bg-[#E31828]",
    };
  }
  return {
    filter: "TECH",
    badge: "DIGITAL TEAM",
    image: "/images/rd-laboratory.jpg",
    icon: Code2,
    accent: "bg-[#101827]",
  };
}

export function HomeCareersShowcase({
  jobs,
  headingPrefix = "Comprehensive",
  headingHighlight = "Career",
  headingSuffix = "Opportunities",
}: {
  jobs: PublicJobCard[];
  headingPrefix?: string;
  headingHighlight?: string;
  headingSuffix?: string;
}) {
  const [activeTab, setActiveTab] = useState("ALL");

  const visibleJobs = jobs.filter((job) => {
    if (activeTab === "ALL") return true;
    return getJobMeta(job.slug).filter === activeTab;
  });

  return (
    <section className="py-16 sm:py-20 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header + Pill Tabs (matching Screenshot 1) */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[11px] font-bold uppercase tracking-widest text-[#E31828]">
            <Sparkles className="w-3.5 h-3.5" />
            Our Open Positions
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101827] tracking-tight">
            {headingPrefix}{" "}
            <span className="text-[#E31828]">{headingHighlight}</span> &amp;{" "}
            {headingSuffix}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Explore current vacancies across inside sales, field sales,
            regional business development, and software engineering — complete
            with online assessments and practical evaluations.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#E31828] text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Image-Topped Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {visibleJobs.map((job) => {
            const meta = getJobMeta(job.slug);
            const Icon = meta.icon;

            return (
              <article
                key={job.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Top Card Banner Image + Badges + Overlapping Icon */}
                  <div className="relative h-44 bg-[#101827] overflow-visible">
                    <Image
                      src={meta.image}
                      alt={job.title}
                      fill
                      className="object-cover opacity-75 group-hover:scale-105 transition-transform duration-500 rounded-t-3xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101827]/75 via-[#101827]/25 to-transparent rounded-t-3xl" />

                    {/* Top-Left & Top-Right Floating Pill Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/95 text-[#101827] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                        {job.department}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-amber-50/95 text-[#101827] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                        {job.preference ? job.preference : meta.badge}
                      </span>
                    </div>

                    {/* Overlapping Square Icon Badge */}
                    <div
                      className={`absolute -bottom-5 left-6 w-11 h-11 rounded-2xl ${meta.accent} text-white flex items-center justify-center shadow-lg border-2 border-white`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="pt-8 px-6 pb-5 space-y-4">
                    <div>
                      <h3 className="text-xl font-extrabold text-[#101827] uppercase tracking-tight">
                        {job.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {job.summary}
                      </p>
                    </div>

                    {/* Meta Pills */}
                    <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200/80 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#E31828]" />
                        {job.locations}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200/80 font-medium">
                        <Clock className="w-3.5 h-3.5 text-[#E31828]" />
                        {job.experience}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F6F9] border border-slate-200/80 font-medium">
                        <GraduationCap className="w-3.5 h-3.5 text-[#E31828]" />
                        {job.qualification}
                      </span>
                    </div>

                    {/* Checkmarked Highlights */}
                    <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      {job.responsibilities.slice(0, 3).map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    href={`/careers/${job.slug}`}
                    className="text-xs font-bold text-[#101827] hover:text-[#E31828] transition-colors"
                  >
                    View Full JD &amp; Exam Info
                  </Link>
                  <Link
                    href={`/apply?position=${job.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-bold transition-colors shadow-xs"
                  >
                    Apply Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
