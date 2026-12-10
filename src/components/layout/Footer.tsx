import React from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  Mail,
  MapPin,
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="hidden md:block bg-white text-[#1e3a54] font-sans border-t border-[#b8cce0]">
      {/* 2. Main Footer Content */}
      <div className="max-w-[1720px] w-full mx-auto py-8 px-4 sm:px-8 lg:px-12 text-xs bg-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Left: Brand & Description */}
        <div className="max-w-md space-y-3">
          <Link to="/" className="inline-block group hover:opacity-95 transition-opacity">
            <img
              src="/hinchmart-logo.png"
              alt="HINCHMART — Everything for Every Construction"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </Link>
          <p className="text-industrial-600 leading-relaxed text-xs font-normal">
            India's trusted B2B marketplace for construction materials, industrial supplies, tools, and equipment with fast delivery and GST billing.
          </p>
        </div>

        {/* Right: Contact Info (Single Right Column) */}
        <div className="space-y-2 text-industrial-500 text-[11px] max-w-sm">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <a href="tel:+918688966666" className="hover:text-brand-600 font-semibold text-industrial-900 transition-colors">
              Customer Support: +91 86889 66666
            </a>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
            <span>Sirisampadha Arcade 1, 5th Floor, Gachibowli, Khajaguda, Hyderabad – 500008, Telangana, India</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <a href="mailto:info@hinchmart.com" className="hover:text-brand-600 font-medium transition-colors">
              info@hinchmart.com
            </a>
          </div>
        </div>
      </div>

      {/* 3. Bottom Legal & Copyright Bar */}
      <div className="border-t border-industrial-200 py-6 px-4 sm:px-8 lg:px-12 text-xs text-industrial-500 bg-industrial-50/70">
        <div className="max-w-[1720px] w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-[11px] text-industrial-500 text-center md:text-left font-medium">
            © {new Date().getFullYear()} HinchMart. All Rights Reserved.
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-industrial-500 text-center md:text-right font-medium">
            <Link to="/terms" className="hover:text-brand-600 transition-colors">
              Terms & Conditions
            </Link>
            <span className="text-industrial-300">•</span>
            <Link to="/privacy" className="hover:text-brand-600 transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
