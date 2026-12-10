import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
} from 'lucide-react';

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By creating an account or transacting on HINCH MART, you agree to abide by these B2B Platform Terms and Conditions, commercial logistics standards, and applicable domestic regulations.',
  },
  {
    title: '2. Commercial Account Verification',
    body: 'Users must maintain authentic business registration details (GSTIN, PAN, Entity details). HINCH MART verifies official tax identifiers prior to authorizing wholesale pricing tiers.',
  },
  {
    title: '3. Orders, Quotations & RFQs',
    body: 'Quotations submitted by verified manufacturers are binding for the agreed validity period. Purchase orders finalized through the application are dispatched according to published delivery timelines.',
  },
  {
    title: '4. Equipment Rental Terms',
    body: 'Rental machinery is inspected prior to site dispatch. Certified machine operators must be permitted designated site access. Return timelines and mobilization fees are governed by active rental agreements.',
  },
  {
    title: '5. Payment & Settlement',
    body: 'Payments processed via Bank Wire, RTGS/NEFT, Corporate Card, or Business Wallet balance are protected until delivery verification.',
  },
];

export const TermsPage: React.FC = () => {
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
                Terms &amp; Conditions
              </h1>
              <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
                Commercial Trade Policies
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-4">
        {/* Hero Intro Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#102C50] via-[#133863] to-[#07852B] p-5 sm:p-7 text-white shadow-[0_10px_28px_rgba(16,44,80,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black tracking-tight">
                HINCH MART Terms &amp; Conditions
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                Commercial Trade &amp; B2B Procurement Policies
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-white/95 shrink-0">
            Effective 2026
          </span>
        </div>

        {/* Terms Section Cards */}
        <div className="space-y-3">
          {TERMS_SECTIONS.map((sec, idx) => (
            <section
              key={sec.title}
              className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#07852B]/30 transition-colors p-4 sm:p-5 shadow-[0_2px_8px_rgba(16,44,80,0.03)] flex items-start gap-3.5"
            >
              <span className="w-8 h-8 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="space-y-1.5 min-w-0">
                <h3 className="text-sm sm:text-[15px] font-extrabold text-[#102C50]">
                  {sec.title.replace(/^\d+\.\s*/, '')}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">{sec.body}</p>
              </div>
            </section>
          ))}
        </div>

        {/* Contact Information */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_2px_8px_rgba(16,44,80,0.03)] flex items-start gap-3.5 text-xs">
          <span className="w-8 h-8 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
            06
          </span>
          <div className="flex-1 space-y-2.5 min-w-0">
            <h3 className="text-sm sm:text-[15px] font-extrabold text-[#102C50]">Contact Information</h3>
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-[#475569]">
            <p className="font-bold text-[#0F172A]">HinchMart Platform Desk</p>
            <p>
              Sirisampadha Arcade 1, 5th Floor, Gachibowli, Khajaguda, Hyderabad – 500008,
              Telangana, India
            </p>
            <p>
              Website:{' '}
              <a
                href="https://www.hinchmart.com/"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#07852B] hover:underline"
              >
                https://www.hinchmart.com/
              </a>
            </p>
            <p>
              Email:{' '}
              <a
                href="mailto:support@hinchmart.com"
                className="font-bold text-[#07852B] hover:underline"
              >
                support@hinchmart.com
              </a>
            </p>
          </div>
          </div>
        </section>
      </div>
    </div>
  );
};
