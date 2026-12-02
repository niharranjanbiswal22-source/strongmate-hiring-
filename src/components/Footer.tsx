import Link from "next/link";
import Image from "next/image";
import { COMPANY_INFO } from "@/lib/company-data";
import { MapPin, Phone, Mail, Clock, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#101827] text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 bg-white rounded-lg px-3 py-2">
              <Image
                src="/images/strongmate-logo.webp"
                alt="Strongmate Chemicals Pvt. Ltd."
                width={150}
                height={38}
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="inline-flex items-center bg-white rounded-lg px-3 py-1.5 ml-2 md:ml-0 md:block md:w-fit">
              <Image
                src="/images/qlumate-logo.webp"
                alt="Qlumate Waterproofing Solutions"
                width={125}
                height={36}
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Strongmate Chemicals Pvt. Ltd. (part of Mangala Group) — delivering
              innovative construction chemicals, Qlumate waterproofing solutions,
              and building care systems across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Recruitment Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Strongmate
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-white transition-colors">
                  Open Positions
                </Link>
              </li>
              <li>
                <Link href="/apply" className="hover:text-white transition-colors">
                  Online Application Form
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Candidate Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Candidate Login
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-slate-400 hover:text-white transition-colors">
                  HR &amp; Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Offices &amp; Plants
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-xs uppercase">
                    {COMPANY_INFO.corporateOffice.label}
                  </p>
                  <p className="text-slate-400">{COMPANY_INFO.corporateOffice.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-xs uppercase">
                    {COMPANY_INFO.manufacturingUnits[0].label}
                  </p>
                  <p className="text-slate-400">
                    {COMPANY_INFO.manufacturingUnits[0].address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Contact Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E31828] shrink-0" />
                <span>{COMPANY_INFO.contact.phones.join(" / ")}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E31828] shrink-0" />
                <a
                  href={`mailto:${COMPANY_INFO.contact.email}`}
                  className="hover:text-white transition-colors"
                >
                  {COMPANY_INFO.contact.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#E31828] shrink-0 mt-0.5" />
                <span className="text-slate-400">{COMPANY_INFO.contact.hours}</span>
              </div>
              <a
                href={COMPANY_INFO.officialWebsite}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg transition-colors mt-1"
              >
                Visit Official Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Strongmate Chemicals Pvt. Ltd. All
            rights reserved.
          </p>
          <p>Smart Hiring &amp; Online Examination Portal</p>
        </div>
      </div>
    </footer>
  );
}
