import React from 'react';
import { useNavigate } from 'react-router-dom';
import { isNativePlatform } from '../services/capacitorService';
import {
  ArrowLeft,
  ExternalLink,
  Info,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

const CORE_PILLARS = [
  {
    title: 'Mill-Certified Supplies',
    desc: 'Direct sourcing of TMT rebar, OPC/PPC cement, structural steel, and plumbing.',
  },
  {
    title: 'Heavy Fleet Rentals',
    desc: 'On-demand dispatch of excavators, tower cranes, loaders, and diesel generators.',
  },
  {
    title: 'Custom RFQ Procurement',
    desc: 'Post exact BOQ requirements and receive competitive bids within 24 hours.',
  },
  {
    title: 'B2B Escrow Protection',
    desc: 'Secure settlement via Letters of Credit, Escrow transfers, and corporate cards.',
  },
];

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-20 md:pb-16">
      {/* Unified Play Store Top Header (Mobile, Tablet & Web) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] truncate">
                About HINCH MART
              </h1>
              <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
                The Construction Megastore
              </p>
            </div>
          </div>

          {!isNativePlatform() && (
            <a
              href="https://play.google.com/store/apps/details?id=com.hinch"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] hover:bg-[#DCFCE7] text-[11px] font-bold transition-colors shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Play Store App</span>
              <span className="sm:hidden">App</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-4">
        {/* Brand & Version Card (Matching AboutScreen) */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 text-center shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-3">
          <img
            src="/logo-horizontal-color.png"
            alt="HINCH MART"
            className="h-11 sm:h-12 w-auto mx-auto object-contain"
          />
          <p className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#64748B]">
            &quot;EVERYTHING FOR EVERY CONSTRUCTION&quot;
          </p>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ECFDF0] text-[#07852B] text-xs font-bold">
            <Info className="w-3.5 h-3.5" />
            <span>Version 1.0.80 (Play Store Release)</span>
          </div>
        </section>

        {/* Details & Corporate Info Card (Matching AboutScreen) */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-5">
          {/* Who We Are */}
          <div className="space-y-1.5">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
              🏗️ Who We Are
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              HINCH MART is a comprehensive home-building and heavy construction e-commerce megastore, connecting civil contractors, builders, and individual home makers directly with verified building materials manufacturers.
            </p>
          </div>

          {/* Core Platform Pillars */}
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
              ⭐ Core Platform Pillars
            </h2>
            <div className="space-y-3">
              {CORE_PILLARS.map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#07852B] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#0F172A]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#64748B] leading-relaxed mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Corporate Tax & Registration */}
          <div className="space-y-2 pt-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
              🏛️ Corporate Tax &amp; Registration
            </h2>
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Legal Entity:</span>
                <span className="font-bold text-[#0F172A]">HINCH MART</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">GSTIN:</span>
                <span className="font-bold text-[#07852B] font-mono">36AEJPN7989Q1Z5</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">State Jurisdiction:</span>
                <span className="font-bold text-[#0F172A]">Telangana (Code 36)</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Helpline / Support:</span>
                <a
                  href="tel:+918688966666"
                  className="font-bold text-[#07852B] hover:underline font-mono"
                >
                  +91 86889 66666
                </a>
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-2 pt-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
              🏦 Bank Details (NEFT / RTGS / IMPS)
            </h2>
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">A/c Name:</span>
                <span className="font-bold text-[#0F172A]">HINCHMART</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">A/c No.:</span>
                <span className="font-bold text-[#0F172A] font-mono">244311010000252</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">IFSC Code:</span>
                <span className="font-bold text-[#07852B] font-mono">UBIN0824437</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Bank Name:</span>
                <span className="font-bold text-[#0F172A]">Union Bank of India</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Branch:</span>
                <span className="font-bold text-[#0F172A]">Khajaguda</span>
              </div>
            </div>
          </div>
        </section>

        {/* Google Play Store Banner Card (Web Only) */}
        {!isNativePlatform() && (
          <a
            href="https://play.google.com/store/apps/details?id=com.hinch"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 bg-white rounded-2xl border border-[#DCFCE7] p-4 shadow-[0_2px_8px_rgba(16,44,80,0.04)] hover:border-[#07852B]/40 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF0] text-[#07852B] flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#07852B]">
                  Official Android App
                </div>
                <div className="text-sm font-black text-[#102C50] truncate">
                  Get HINCH MART on Google Play
                </div>
                <div className="text-[11px] text-[#64748B] truncate">
                  play.google.com/store/apps/details?id=com.hinch
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#07852B] text-white text-xs font-extrabold shrink-0">
              <span>Open</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </div>
          </a>
        )}
      </div>
    </div>
  );
};

