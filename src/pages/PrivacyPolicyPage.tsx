import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Globe, Calendar, ArrowLeft } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-20 md:pb-16">
      {/* Unified Play Store Top Header (Mobile, Tablet & Web) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-3">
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
                Privacy Policy
              </h1>
              <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
                Data Protection &amp; Usage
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
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black tracking-tight">
                HINCH MART Privacy Policy
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                Enterprise Security Standards
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-white/95 shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span>Effective: August 22, 2026</span>
          </span>
        </div>

        {/* Content Container */}
        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#E2E8F0] shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-7 text-xs sm:text-sm text-[#334155] leading-relaxed font-sans">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              1. Introduction
            </h2>
            <p>
              Welcome to <strong>HinchMart</strong> (“HinchMart,” “we,” “our,” or “us”).
            </p>
            <p>
              We respect your privacy and are committed to protecting the personal information you provide when you visit our website, contact us, submit an inquiry, use our services, or otherwise interact with HinchMart.
            </p>
            <p>
              This Privacy Policy explains what information we collect, why we collect it, how we use and protect it, and the choices available to you.
            </p>
            <p className="font-semibold text-industrial-900">
              By using our website or services, you acknowledge this Privacy Policy.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              2. Company Information
            </h2>
            <p className="font-bold text-industrial-900">HinchMart</p>
            
            <div className="pt-2 max-w-md">
              <div className="p-4 rounded-2xl bg-industrial-50 border border-industrial-200 space-y-2">
                <div className="font-bold text-xs uppercase text-brand-700 tracking-wider">Registered Office</div>
                <div className="text-xs text-industrial-700 space-y-1">
                  <p className="font-semibold text-industrial-900">Sirisampadha Arcade 1, 5th Floor,</p>
                  <p>Gachibowli, Khajaguda,</p>
                  <p>Hyderabad – 500008,</p>
                  <p>Telangana, India</p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2 text-xs">
              <Globe className="w-4 h-4 text-brand-600" />
              <span>Official Website: </span>
              <a
                href="https://www.hinchmart.com/"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-brand-600 hover:text-brand-700 underline"
              >
                https://www.hinchmart.com/
              </a>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              3. Information We May Collect
            </h2>
            <p>Depending on how you interact with us, we may collect information such as:</p>
            
            <div className="space-y-3 pl-2">
              <div>
                <h3 className="font-bold text-industrial-900 text-sm mb-1.5">Personal Information</h3>
                <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
                  <li>Full name</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>Business or company name</li>
                  <li>Job title or designation</li>
                  <li>Billing or business address</li>
                  <li>Country, state, city, and postal code</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-industrial-900 text-sm mb-1.5">Business Information</h3>
                <p className="text-xs text-industrial-600 mb-1">For business inquiries or services, we may collect:</p>
                <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
                  <li>Company name and contact details</li>
                  <li>Business requirements and specifications</li>
                  <li>Product or service requirements</li>
                  <li>Quotations, RFQs, and inquiry information</li>
                  <li>Transaction and order records</li>
                  <li>Tax or business registration information (e.g. GSTIN, PAN, CIN) where necessary</li>
                  <li>Documents voluntarily provided for business verification or service delivery</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-industrial-900 text-sm mb-1.5">Technical Information</h3>
                <p className="text-xs text-industrial-600 mb-1">When you use our website, certain technical information may be collected automatically, including:</p>
                <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
                  <li>IP address</li>
                  <li>Browser type and version</li>
                  <li>Device type and operating system</li>
                  <li>Pages visited and referral source</li>
                  <li>Approximate geographic location</li>
                  <li>Date and time of access & website interaction metrics</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              4. How We Use Your Information
            </h2>
            <p>We may use information collected through our website and services to:</p>
            <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
              <li>Provide our products, procurement marketplace, and logistics services</li>
              <li>Respond to inquiries and communicate with customers and business partners</li>
              <li>Prepare quotations, BOQ evaluations, or proposals</li>
              <li>Process business transactions, purchase orders, and tax invoices</li>
              <li>Provide dedicated customer support and manage business relationships</li>
              <li>Improve our website performance and user experience</li>
              <li>Maintain website security and detect and prevent fraud or misuse</li>
              <li>Maintain business and transaction records in compliance with Indian GST & international regulations</li>
              <li>Comply with applicable legal and regulatory requirements</li>
              <li>Send service-related communications and permitted marketing updates</li>
            </ul>
            <p className="text-xs text-industrial-600 italic">
              We do not use personal information for purposes that are materially different from those described here without providing appropriate notice or obtaining consent where required.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              5. Legal Basis for Processing
            </h2>
            <p>Where applicable law requires a legal basis for processing personal information, we may process information based on:</p>
            <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
              <li>Your consent</li>
              <li>Performance of a contract</li>
              <li>Steps requested before entering into a contract</li>
              <li>Compliance with legal obligations</li>
              <li>Our legitimate business interests</li>
              <li>Protection against fraud, security threats, or misuse</li>
            </ul>
            <p className="text-xs text-industrial-600">
              You may withdraw consent where processing is based on consent, subject to applicable legal requirements.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              6. Cookies and Similar Technologies
            </h2>
            <p>Our website may use cookies and similar technologies to:</p>
            <ul className="list-disc pl-5 space-y-1 text-industrial-600 text-xs">
              <li>Keep the website functioning properly and remember user preferences</li>
              <li>Understand website usage and improve platform responsiveness</li>
              <li>Measure traffic and engagement, and provide analytics and security protection</li>
            </ul>
            <p className="text-xs text-industrial-600">
              Where required by applicable law, we will request consent before placing non-essential cookies. You can also manage cookies through your browser settings.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              7. Analytics and Third-Party Services
            </h2>
            <p>We may use third-party service providers for hosting, cloud infrastructure, analytics, customer support, and payment processing. These providers process information on our behalf only as necessary to provide their services under strict confidentiality agreements.</p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              8. Payments
            </h2>
            <p>If payment functionality is offered, payment information is securely processed by authorized third-party payment gateways (e.g. Razorpay, UPI, NetBanking). HinchMart may receive transaction confirmation details such as payment status, transaction ID, amount, and billing info. We do not directly store complete credit or debit card credentials.</p>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              9. How We Share Information
            </h2>
            <p>We may share information with authorized employees, technology providers, professional advisers, and government authorities when required by law. <strong>We do not sell personal information for monetary consideration.</strong></p>
          </section>

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              10. International Data Transfers
            </h2>
            <p>Because HinchMart operates across the United States and India and may use international service providers, personal information may be processed or stored outside the country where it was originally collected, in compliance with applicable cross-border data protection standards.</p>
          </section>

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              11. Data Security
            </h2>
            <p>We implement robust administrative, technical, and physical safeguards designed to protect your information against unauthorized access, loss, alteration, or disclosure.</p>
          </section>

          {/* Section 12 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              12. Data Retention
            </h2>
            <p>We retain personal information only for as long as reasonably necessary to fulfill the purposes for which it was collected, resolve disputes, and comply with tax, statutory, and accounting rules.</p>
          </section>

          {/* Section 13 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              13. Your Privacy Rights
            </h2>
            <p>Depending on your jurisdiction, you have rights to access, correct, delete, or restrict the processing of your personal information, or withdraw consent. Contact our privacy desk to exercise these rights.</p>
          </section>

          {/* Section 14 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              14. Marketing Communications
            </h2>
            <p>You can opt out of marketing emails anytime via the unsubscribe link or by contacting us directly.</p>
          </section>

          {/* Section 15 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              15. Children's Privacy
            </h2>
            <p>Our business procurement services are not intended for children under 18 years of age.</p>
          </section>

          {/* Section 16 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              16. Third-Party Links
            </h2>
            <p>Our website may contain links to third-party portals with their own privacy policies.</p>
          </section>

          {/* Section 17 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              17. Business Transfers
            </h2>
            <p>In the event of a merger, acquisition, or restructuring, user information may be transferred as part of the business assets.</p>
          </section>

          {/* Section 18 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              18. Changes to This Privacy Policy
            </h2>
            <p>We may update this policy periodically. Revisions will be reflected with an updated "Last Updated" date.</p>
          </section>

          {/* Section 19 */}
          <section className="space-y-4 pt-2">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-200 pb-2">
              19. Contact Us
            </h2>
            <p>For questions, requests, or concerns regarding this Privacy Policy or the handling of personal information, contact:</p>
            
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="font-black text-sm text-[#07852B]">HinchMart</div>
              
              <div className="text-xs text-[#475569] space-y-1.5 max-w-md">
                <div className="font-bold text-[#0F172A]">Registered Corporate Office</div>
                <p>Sirisampadha Arcade 1, 5th Floor, Gachibowli, Khajaguda, Hyderabad – 500008, Telangana, India</p>
                <p className="pt-1">
                  Email:{' '}
                  <a href="mailto:support@hinchmart.com" className="text-[#07852B] font-bold hover:underline">
                    support@hinchmart.com
                  </a>
                </p>
                <p>
                  Website:{' '}
                  <a
                    href="https://www.hinchmart.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#07852B] font-bold hover:underline"
                  >
                    https://www.hinchmart.com/
                  </a>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
