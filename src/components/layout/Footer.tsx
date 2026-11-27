import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  FileText,
  PhoneCall,
  Mail,
  MapPin,
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-[#1e3a54] font-sans border-t border-[#b8cce0]">
      {/* 1. Value Proposition Pillars */}
      <div className="border-b border-[#b8cce0] bg-[#f0f4f8]/60 py-10 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1720px] w-full mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-industrial-200 shadow-subtle hover:border-brand-300 transition-all">
            <div className="p-3 rounded-xl bg-brand-50 text-brand-600 shrink-0 border border-brand-200/50">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-industrial-950 font-bold text-sm">100% GST & MTC Verified</h4>
              <p className="text-xs text-industrial-500 mt-1">
                Direct primary mill test certificates & authentic GST e-invoices for 100% Input Tax Credit (ITC).
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-industrial-200 shadow-subtle hover:border-brand-300 transition-all">
            <div className="p-3 rounded-xl bg-brand-50 text-brand-600 shrink-0 border border-brand-200/50">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-industrial-950 font-bold text-sm">Direct Site Transit Fleet</h4>
              <p className="text-xs text-industrial-500 mt-1">
                Heavy vehicle transit (trailers, 10-wheelers) with live weighbridge slips & E-Way Bill tracking.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-industrial-200 shadow-subtle hover:border-brand-300 transition-all">
            <div className="p-3 rounded-xl bg-brand-50 text-brand-600 shrink-0 border border-brand-200/50">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-industrial-950 font-bold text-sm">Enterprise PayLater (45 Days)</h4>
              <p className="text-xs text-industrial-500 mt-1">
                Revolving credit lines up to ₹50 Lakhs for contractors, SMEs, and infrastructure developers.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-industrial-200 shadow-subtle hover:border-brand-300 transition-all">
            <div className="p-3 rounded-xl bg-brand-50 text-brand-600 shrink-0 border border-brand-200/50">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-industrial-950 font-bold text-sm">Wholesale RFQ Bidding</h4>
              <p className="text-xs text-industrial-500 mt-1">
                Broadcast custom BOQs & bulk cutting schedules to 500+ authorized manufacturers simultaneously.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Links */}
      <div className="max-w-[1720px] w-full mx-auto py-12 px-4 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 text-xs bg-white">
        {/* Company Info */}
        <div className="lg:col-span-2 space-y-4">
          <Link to="/" className="inline-block group hover:opacity-95 transition-opacity">
            <img
              src="/hinchmart-logo.png"
              alt="HINCHMART — Everything for Every Construction"
              className="h-12 sm:h-14 w-auto object-contain"
            />
          </Link>
          
          <p className="text-industrial-600 leading-relaxed pr-4 text-xs font-normal">
            India's trusted B2B marketplace for construction materials, industrial supplies, tools, and equipment with fast delivery and GST billing.
          </p>

          {/* Customer Support Desk Callout */}
          <div className="bg-brand-50/60 border border-brand-200/80 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-2xs max-w-sm">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] text-brand-800 font-bold uppercase tracking-wider">Customer Support Desk</div>
              <a href="tel:+918688966666" className="text-sm font-black text-industrial-950 hover:text-brand-600 transition-colors font-mono tracking-wide">
                +91 86889 66666
              </a>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 text-industrial-500 text-[11px]">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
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

        {/* Categories */}
        <div className="space-y-3">
          <h4 className="text-industrial-950 font-black uppercase tracking-wider text-xs">Primary Materials</h4>
          <ul className="space-y-2 text-industrial-600">
            <li><Link to="/catalog?category=TMT+Steel+%26+Rebars" className="hover:text-brand-600 transition-colors font-medium">TMT Rebars (Fe550D / Fe500D)</Link></li>
            <li><Link to="/catalog?category=Cement+%26+Aggregates" className="hover:text-brand-600 transition-colors font-medium">OPC 53 / PPC Cement Bags</Link></li>
            <li><Link to="/catalog?category=Industrial+Electrical" className="hover:text-brand-600 transition-colors font-medium">Armoured XLPE Copper Cables</Link></li>
            <li><Link to="/catalog?category=Pipes+%26+Plumbing" className="hover:text-brand-600 transition-colors font-medium">HDPE & CPVC Industrial Pipes</Link></li>
            <li><Link to="/catalog?category=Solar+%26+Renewable+Energy" className="hover:text-brand-600 transition-colors font-medium">Mono PERC Solar PV Panels</Link></li>
            <li><Link to="/catalog?category=Heavy+Power+Tools" className="hover:text-brand-600 transition-colors font-medium">Demolition Hammers & Cutters</Link></li>
          </ul>
        </div>

        {/* B2B Solutions */}
        <div className="space-y-3">
          <h4 className="text-industrial-950 font-black uppercase tracking-wider text-xs">Enterprise Solutions</h4>
          <ul className="space-y-2 text-industrial-600">
            <li><Link to="/rfq" className="hover:text-brand-600 transition-colors font-medium">Broadcast Bulk RFQ</Link></li>
            <li><Link to="/orders" className="hover:text-brand-600 transition-colors font-medium">Live Consignment Tracking</Link></li>
            <li><Link to="/invoices" className="hover:text-brand-600 transition-colors font-medium">GST Tax Invoice Portal</Link></li>
            <li><Link to="/catalog?deals=true" className="hover:text-brand-600 transition-colors font-medium">Wholesale Tier Deals</Link></li>
            <li><Link to="/account" className="hover:text-brand-600 transition-colors font-medium">Multi-Project Site Address Book</Link></li>
          </ul>
        </div>

        {/* Regional Hubs & Compliance */}
        <div className="space-y-3">
          <h4 className="text-industrial-950 font-black uppercase tracking-wider text-xs">Regional Stock Depots</h4>
          <ul className="space-y-2 text-industrial-600 font-medium">
            <li>Sanathnagar Steel & Cement Depot</li>
            <li>Cherlapally Logistics Hub</li>
            <li>HITEC City Industrial Corridor</li>
            <li>Patancheru Building Materials Yard</li>
            <li>Uppal Construction Supply Hub</li>
            <li>Secunderabad Freight Terminal</li>
          </ul>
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
