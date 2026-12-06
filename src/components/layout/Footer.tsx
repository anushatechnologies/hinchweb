import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryApi } from '../../api/categoryApi';
import type { Category } from '../../types';

import {
  ChevronDown,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Truck,
  CreditCard,
  FileText,
  CheckCircle2,
} from 'lucide-react';

// ==================================================
// CONFIGURATION
// ==================================================

const SUPPORT_PHONE = '918688966666';

const WHATSAPP_URL = `https://wa.me/${SUPPORT_PHONE}?text=${encodeURIComponent(
  'Hello HinchMart, I need assistance.'
)}`;

const PLAY_STORE_URL =
  'https://play.google.com/store/search?q=HinchMart&c=apps';

// ==================================================
// HELPER FUNCTIONS
// ==================================================

const createSlug = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

const sortByDisplayOrder = <
  T extends {
    name: string;
    sortOrder?: number;
  },
>(
  items: T[]
): T[] => {
  return [...items].sort((a, b) => {
    const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    return a.name.localeCompare(b.name);
  });
};

// ==================================================
// CUSTOM ICONS
// ==================================================

const WhatsAppIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-5 w-5 shrink-0"
    aria-hidden="true"
  >
    <path d="M20.52 3.48A11.87 11.87 0 0 0 12.05 0C5.45 0 .08 5.37.08 11.97c0 2.11.55 4.17 1.6 5.98L0 24l6.2-1.63a11.94 11.94 0 0 0 5.85 1.52h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.51-8.44ZM12.06 21.9a9.94 9.94 0 0 1-5.07-1.39l-.36-.21-3.68.97.98-3.59-.23-.37a9.88 9.88 0 0 1-1.52-5.34c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.9 9.89Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.28.3-1.05 1.03-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.23 5.14 4.53.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35Z" />
  </svg>
);

const PlayStoreIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-5 w-5 shrink-0"
    aria-hidden="true"
  >
    <path d="M3.3 2.3c-.2.3-.3.7-.3 1.2v17c0 .5.1.9.3 1.2l9.1-9.7L3.3 2.3Zm1.1-.8 9.1 9.7 2.7-2.9L5.6 1.1c-.4-.2-.8-.2-1.2.4Zm0 21c.4.4.8.5 1.2.3l10.6-7.2-2.7-2.9-9.1 9.8Zm16-11.9-3.1-1.8-2.9 3.1 2.9 3.1 3.1-1.8c1-.6 1-2 0-2.6Z" />
  </svg>
);

// ==================================================
// REUSABLE FOOTER LINK
// ==================================================

interface FooterLinkProps {
  to: string;
  children: React.ReactNode;
}

const FooterLink: React.FC<FooterLinkProps> = ({
  to,
  children,
}) => (
  <Link
    to={to}
    className="block w-fit text-sm leading-relaxed text-gray-600 transition-colors hover:translate-x-1 hover:text-brand-600"
  >
    {children}
  </Link>
);

// ==================================================
// MAIN FOOTER COMPONENT
// ==================================================

export const Footer: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryError, setCategoryError] = useState(false);

  const [expandedCategories, setExpandedCategories] = useState<
    Set<string>
  >(new Set());

  const [email, setEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  // ==================================================
  // FETCH CATEGORIES
  // ==================================================

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getCategories({
          active: true,
          includeSubcategories: true,
        });

        if (isMounted) {
          setCategories(sortByDisplayOrder(data));
          setCategoryError(false);
        }
      } catch (error) {
        console.error('Footer category loading failed:', error);

        if (isMounted) {
          setCategoryError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==================================================
  // CATEGORY DROPDOWN
  // ==================================================

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((previous) => {
      const updated = new Set(previous);

      if (updated.has(categoryId)) {
        updated.delete(categoryId);
      } else {
        updated.add(categoryId);
      }

      return updated;
    });
  };

  // ==================================================
  // NEWSLETTER
  // ==================================================

  const handleNewsletterSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!email.trim()) {
      return;
    }

    // UI only. Connect to the newsletter API when available.
    setNewsletterMessage(
      'Newsletter subscription is not connected yet. Please check back soon.'
    );

    setEmail('');
  };

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <footer className="w-full border-t border-gray-200 bg-white font-sans text-gray-900">

      {/* ==========================================
          1. TRUST FEATURES
      ========================================== */}

      <section className="border-b border-gray-200 bg-gray-50">

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-y-5 px-5 py-7 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-6 lg:px-10">

          {[
            {
              icon: ShieldCheck,
              title: 'Verified Products',
              description: 'GST & MTC support',
            },
            {
              icon: Truck,
              title: 'Reliable Delivery',
              description: 'Site delivery support',
            },
            {
              icon: CreditCard,
              title: 'Business Payments',
              description: 'Enterprise solutions',
            },
            {
              icon: FileText,
              title: 'Bulk RFQ',
              description: 'Wholesale quotations',
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex items-center justify-center gap-3"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50">
                  <Icon className="h-6 w-6 text-brand-600" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold leading-5 text-gray-900 sm:text-base">
                    {feature.title}
                  </p>

                  <p className="mt-1 text-xs leading-4 text-gray-500 sm:text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}

        </div>
      </section>

      {/* ==========================================
          2. MAIN FOOTER CONTENT
      ========================================== */}

      <section className="mx-auto max-w-[1600px] px-5 py-12 lg:px-10 lg:py-16">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">

          {/* --------------------------------------
              COLUMN 1: COMPANY
          -------------------------------------- */}

          <div className="space-y-5 lg:col-span-3">

            <Link
              to="/"
              className="inline-block"
              aria-label="HinchMart Home"
            >
              <img
                src="/hinchmart-logo.png"
                alt="HinchMart"
                className="h-12 w-auto max-w-[190px] object-contain"
              />
            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-500">
              India's B2B marketplace for construction materials,
              industrial supplies, tools and equipment.
              Source products for your business with ease.
            </p>

            {/* CONTACT DETAILS */}

            <div className="space-y-4 pt-1">

              <a
                href="tel:+918688966666"
                className="flex items-center gap-3 text-sm text-gray-700 transition-colors hover:text-brand-600"
              >
                <Phone className="h-4 w-4 shrink-0 text-brand-600" />
                +91 86889 66666
              </a>

              <a
                href="mailto:info@hinchmart.com"
                className="flex items-center gap-3 text-sm text-gray-700 transition-colors hover:text-brand-600"
              >
                <Mail className="h-4 w-4 shrink-0 text-brand-600" />
                info@hinchmart.com
              </a>

              <div className="flex items-start gap-3 text-sm leading-relaxed text-gray-500">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />

                <span>
                  Sirisampadha Arcade 1, 5th Floor,
                  Gachibowli, Khajaguda, Hyderabad –
                  500008, Telangana, India
                </span>
              </div>

            </div>

            {/* WHATSAPP */}

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact HinchMart on WhatsApp"
              className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#1da851] hover:shadow-md"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>

          </div>

          {/* --------------------------------------
              COLUMN 2: CATEGORIES
          -------------------------------------- */}

          <div className="lg:col-span-4">

            <h3 className="mb-6 text-sm font-bold uppercase tracking-wide text-gray-950">
              Categories
            </h3>

            {/* LOADING */}

            {isLoading && (
              <div className="space-y-5">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="h-5 w-full animate-pulse rounded bg-gray-100"
                  />
                ))}
              </div>
            )}

            {/* ERROR */}

            {!isLoading && categoryError && (
              <p className="text-sm text-red-600">
                Unable to load categories. Please refresh the page.
              </p>
            )}

            {/* CATEGORY ACCORDION */}

            {!isLoading &&
              !categoryError &&
              categories.length > 0 && (

                <div className="space-y-1">

                  {sortByDisplayOrder(categories).map((category) => {

                    const categorySlug =
                      category.slug || createSlug(category.name);

                    const categoryId = String(
                      category.categoryId ||
                      category.id ||
                      categorySlug
                    );

                    const subcategories = sortByDisplayOrder(
                      (category.subcategories || []).filter(
                        (item) => item.active !== false
                      )
                    );

                    const isExpanded =
                      expandedCategories.has(categoryId);

                    return (
                      <div
                        key={categoryId}
                        className="border-b border-gray-100 last:border-b-0"
                      >

                        <div className="flex items-center justify-between gap-3 py-3">

                          <Link
                            to={`/category/${encodeURIComponent(categorySlug)}`}
                            className="min-w-0 flex-1 text-sm font-medium text-gray-700 transition-colors hover:text-brand-600"
                          >
                            {category.name}
                          </Link>

                          {subcategories.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleCategory(categoryId)}
                              aria-label={`${
                                isExpanded ? 'Collapse' : 'Expand'
                              } ${category.name}`}
                              aria-expanded={isExpanded}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition-all hover:bg-gray-100 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}

                        </div>

                        {/* SUBCATEGORIES */}

                        {subcategories.length > 0 && (
                          <div
                            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                              isExpanded
                                ? 'grid-rows-[1fr]'
                                : 'grid-rows-[0fr]'
                            }`}
                          >

                            <div className="overflow-hidden">

                              <ul className="mb-3 ml-2 space-y-2 border-l-2 border-brand-100 py-1 pl-4">

                                {subcategories.map((subcategory) => {

                                  const subcategorySlug =
                                    subcategory.slug ||
                                    createSlug(subcategory.name);

                                  return (
                                    <li
                                      key={
                                        subcategory.subcategoryId ||
                                        subcategory.id ||
                                        subcategorySlug
                                      }
                                    >
                                      <Link
                                        to={`/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subcategorySlug)}`}
                                        className="block py-1 text-xs leading-relaxed text-gray-500 transition-all hover:translate-x-1 hover:text-brand-600"
                                      >
                                        {subcategory.name}
                                      </Link>
                                    </li>
                                  );
                                })}

                              </ul>

                            </div>
                          </div>
                        )}

                      </div>
                    );
                  })}

                </div>
              )}

            {/* EMPTY STATE */}

            {!isLoading &&
              !categoryError &&
              categories.length === 0 && (
                <p className="text-sm text-gray-500">
                  Categories are currently unavailable.
                </p>
              )}

            <Link
              to="/catalog"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800"
            >
              View All Products
              <ChevronRight className="h-4 w-4" />
            </Link>

          </div>

          {/* --------------------------------------
              COLUMN 3: QUICK LINKS
          -------------------------------------- */}

          <div className="lg:col-span-2">

            <h3 className="mb-6 text-sm font-bold uppercase tracking-wide text-gray-950">
              Quick Links
            </h3>

            <div className="space-y-4">

              <FooterLink to="/">
                Home
              </FooterLink>

              <FooterLink to="/catalog">
                Browse Products
              </FooterLink>

              <FooterLink to="/rfq">
                Post Bulk RFQ
              </FooterLink>

              <FooterLink to="/orders">
                Track Orders
              </FooterLink>

              <FooterLink to="/invoices">
                GST Invoices
              </FooterLink>

              <FooterLink to="/account">
                My Account
              </FooterLink>

              <FooterLink to="/catalog?deals=true">
                Wholesale Deals
              </FooterLink>

              <FooterLink to="/rfq">
                Sell with Us
              </FooterLink>

              <FooterLink to="/terms">
                Terms & Conditions
              </FooterLink>

              <FooterLink to="/privacy">
                Privacy Policy
              </FooterLink>

            </div>

          </div>

          {/* --------------------------------------
              COLUMN 4: DOWNLOAD APP
          -------------------------------------- */}

          <div className="lg:col-span-3">

            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-950">
              Download App
            </h3>

            <p className="mb-6 text-sm leading-7 text-gray-500">
              Access products, manage orders and explore
              wholesale deals from your mobile device.
            </p>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Find HinchMart on Google Play"
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 px-4 py-4 text-sm font-semibold text-gray-800 transition-all hover:border-brand-500 hover:bg-gray-50 hover:shadow-sm"
            >
              <PlayStoreIcon />
              <span>Get it on Google Play</span>
            </a>

            {/* SUPPORT CARD */}

            <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-5">

              <p className="text-sm font-semibold text-gray-900">
                Need Help?
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Our support team can help with orders,
                products and business enquiries.
              </p>

              <a
                href="tel:+918688966666"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-600 transition-colors hover:text-brand-800"
              >
                <Phone className="h-4 w-4" />
                Call Customer Support
              </a>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          3. REGIONAL STOCK DEPOTS
      ========================================== */}

      <section className="border-y border-gray-200 px-5 py-4 lg:px-10">

        <div className="mx-auto flex max-w-[1600px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-600" />

            <span className="text-xs font-bold text-gray-800">
              Regional Stock Depots
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-500">

            <span>Sanathnagar</span>
            <span className="text-gray-300">|</span>

            <span>Cherlapally</span>
            <span className="text-gray-300">|</span>

            <span>HITEC City</span>
            <span className="text-gray-300">|</span>

            <span>Patancheru</span>
            <span className="text-gray-300">|</span>

            <span>Uppal</span>
            <span className="text-gray-300">|</span>

            <span>Secunderabad</span>

          </div>

        </div>
      </section>

      {/* ==========================================
          4. NEWSLETTER
      ========================================== */}

      <section className="border-b border-gray-200 bg-gray-50 px-5 py-8 lg:px-10">

        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h3 className="text-base font-bold text-gray-950">
              Stay Updated with HinchMart
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Get updates about products, wholesale deals and offers.
            </p>
          </div>

          <div className="w-full max-w-lg">

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col gap-2 sm:flex-row"
            >

              <div className="relative min-w-0 flex-1">

                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setNewsletterMessage('');
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  autoComplete="email"
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />

              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <Send className="h-4 w-4" />
                Subscribe
              </button>

            </form>

            {newsletterMessage && (
              <p
                role="status"
                className="mt-3 flex items-start gap-2 text-xs text-gray-600"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                {newsletterMessage}
              </p>
            )}

          </div>

        </div>
      </section>

      {/* ==========================================
          5. COPYRIGHT
      ========================================== */}

      <section className="px-5 py-5 lg:px-10">

        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 sm:flex-row">

          <p className="text-center text-xs text-gray-500 sm:text-left">
            © {new Date().getFullYear()} HinchMart. All Rights Reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-gray-500">

            <Link
              to="/terms"
              className="transition-colors hover:text-brand-600"
            >
              Terms & Conditions
            </Link>

            <Link
              to="/privacy"
              className="transition-colors hover:text-brand-600"
            >
              Privacy Policy
            </Link>

          </div>

        </div>

      </section>

    </footer>
  );
};

export default Footer;