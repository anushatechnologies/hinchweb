import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isNativePlatform } from '../services/capacitorService';
import {
  ArrowLeft,
  ExternalLink,
  RotateCcw,
  Smartphone,
} from 'lucide-react';

const REFUND_SECTIONS = [
  {
    title: '1. Order Cancellation Policy',
    body: 'Orders may be cancelled prior to supplier dispatch confirmation from the My Orders screen or by contacting our support desk. Once bulk steel, cement, or freight transport is dispatched from the regional stockyard, cancellations may incur mobilization or transit charges.',
  },
  {
    title: '2. Return & Replacement Eligibility',
    body: 'Returns or replacements are accepted within 48 hours of delivery exclusively for wrong items supplied, quantity shortages verified at unloading, or Transit-damaged sealed packages/equipment. Opened cement bags, cut-to-order TMT steel lengths, or site-used materials are non-returnable unless manufacturing defects are established by mill test verification.',
  },
  {
    title: '3. Inspection & Quality Claim Process',
    body: 'To request a return or replacement, raise a support ticket on HINCH MART with your Order ID, weighbridge slip or delivery challan, and clear photos/videos recorded at the time of site unloading. Our QA specialist reviews claims within 24 working hours.',
  },
  {
    title: '4. Refund Processing & Settlement Timeline',
    body: 'Approved refunds are credited to the original payment method (UPI, Corporate Card, NetBanking, or Bank Transfer) or B2B Wallet within 5 to 7 business days after returned stock inspection at the supplying depot.',
  },
  {
    title: '5. Custom RFQ & Rental Mobilization',
    body: 'For bespoke RFQ orders and heavy equipment rentals, cancellation notice timelines and demobilization adjustments follow the confirmed quotation/rental agreement signed prior to dispatch.',
  },
];

export const RefundPolicyPage: React.FC = () => {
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
                Cancellation, Returns &amp; Refund
              </h1>
              <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
                Order Cancellation &amp; Replacement Policy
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

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-3.5">
        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_2px_8px_rgba(16,44,80,0.04)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#DCFCE7] text-[#078B01] flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
              HINCH MART Cancellation &amp; Refund Policy
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Transparent B2B &amp; retail return standards for construction materials
            </p>
          </div>
        </div>

        {/* Section Cards (Matching Play Store LegalScreens) */}
        {REFUND_SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_1px_4px_rgba(16,44,80,0.03)] space-y-1.5"
          >
            <h3 className="text-sm font-extrabold text-[#0F172A]">{sec.title}</h3>
            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">{sec.body}</p>
          </section>
        ))}

        {/* Need Assistance Card */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_1px_4px_rgba(16,44,80,0.03)] space-y-2.5 text-xs">
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            6. Cancellation &amp; Refund Helpdesk
          </h3>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-[#475569]">
            <p className="font-bold text-[#0F172A]">HINCH MART Support Desk</p>
            <p>
              Helpline:{' '}
              <a href="tel:+918688966666" className="font-bold text-[#07852B] hover:underline">
                +91 86889 66666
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
            <div className="pt-1 flex flex-wrap gap-3">
              <Link to="/support" className="font-bold text-[#07852B] hover:underline">
                Open Support Ticket →
              </Link>
              <Link to="/privacy" className="font-bold text-[#0F172A] hover:underline">
                Privacy Policy
              </Link>
            </div>
          </div>
        </section>

        {/* Play Store App Banner (Web Only) */}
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
                  Android App
                </div>
                <div className="text-sm font-black text-[#102C50] truncate">
                  Get HINCH MART on Google Play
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

