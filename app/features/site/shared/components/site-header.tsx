import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { adminLoginRoute } from "@/features/shared/routes/admin-auth-routes";
import { patientLoginRoute } from "@/features/shared/routes/patient-auth-routes";
import { useSiteStore } from "@/features/site-shell/context";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import React from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { SECTION_ID_DOCTORS, SECTION_ID_SERVICES } from "../../home/const";
import { facilityConfig } from "@/core/config/facility-config";

type NavLinkItem = {
  label: string;
  href: string;
  type: "href" | "route";
};

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const { contactInfo } = useSiteStore();
  const { t } = useTranslation('site');

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreOpen && !(event.target as Element).closest('.more-dropdown')) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [moreOpen]);

  const NAV_LINKS: NavLinkItem[] = [
    { label: t('nav_services'), href: `/#${SECTION_ID_SERVICES}`, type: "route" },
    { label: t('nav_our_doctors'), href: `/#${SECTION_ID_DOCTORS}`, type: "route" },
    { label: t('nav_patient_login'), href: patientLoginRoute, type: "route" },
    { label: t('nav_admin_login'), href: adminLoginRoute, type: "route" },
  ];

  const MORE_LINKS: NavLinkItem[] = [
    { label: t('nav_about_us'), href: facilityConfig.legalLinks.aboutUs, type: "route" },
    { label: t('nav_privacy_policy'), href: facilityConfig.legalLinks.privacyPolicy, type: "route" },
    { label: t('nav_terms_of_service'), href: facilityConfig.legalLinks.termsOfService, type: "route" },
    { label: t('nav_refund_policy'), href: facilityConfig.legalLinks.refundPolicy, type: "route" },
    { label: t('nav_contact_us'), href: facilityConfig.legalLinks.contactUs, type: "route" },
  ];

  return (
    <header className="fixed top-0 z-40 w-full bg-white/60 backdrop-blur-md shadow-sm">
      {/* Mobile phone number header */}
      <div className="lg:hidden bg-linear-to-r from-primary-600 via-primary-700 to-primary-800 px-4 py-3">
        <div className="flex justify-center">
          <a
            href={`tel:${contactInfo.bookingPhone}`}
            className="inline-flex items-center gap-2 text-on-primary hover:text-on-primary/90 transition font-semibold text-sm cursor-pointer"
          >
            <Phone size={16} className="text-on-primary" />
            <span>{t('phone_bar_text', { phone: contactInfo.bookingDisplayPhone })}</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <Link to="/"><BrandLogo /></Link>
            <nav className="hidden lg:flex items-center gap-8 text-base-m ml-12">
              {NAV_LINKS.map(({ label, href }) => (
                <Link key={label} to={href} className="text-default hover:text-primary-600 hover:bg-primary-50 px-3 py-2 rounded-lg transition-all duration-200 font-medium cursor-pointer">
                  {label}
                </Link>
              ))}
              <div className="relative more-dropdown">
                <button
                  onClick={() => setMoreOpen(!moreOpen)}
                  className="text-default hover:text-primary-600 hover:bg-primary-50 px-3 py-2 rounded-lg transition-all duration-200 font-medium flex items-center gap-1 cursor-pointer"
                >
                  {t('nav_more')}
                  <ChevronDown size={16} className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
                </button>
                {moreOpen && (
                  <div className="absolute top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 py-2 z-50">
                    {MORE_LINKS.map(({ label, href }) => (
                      <Link
                        key={label}
                        to={href}
                        className="block px-4 py-2 text-sm text-default hover:bg-primary-50 hover:text-primary-600 transition-colors cursor-pointer"
                        onClick={() => setMoreOpen(false)}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <a
                href={`tel:${contactInfo.bookingPhone}`}
                className="ml-4 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-primary-600 via-primary-700 to-primary-800 px-5 py-2.5 text-on-primary font-semibold shadow-sm hover:shadow-md hover:from-primary-700 hover:via-primary-800 hover:to-primary-900 transition-all duration-300 transform hover:scale-105 text-sm border border-white/20 cursor-pointer"
              >
                <Phone size={16} />
                {t('book_appointment_button', { phone: contactInfo.bookingDisplayPhone })}
              </a>
            </nav>
            <div className="lg:hidden">
              <button
                aria-label={t('toggle_navigation')}
                className="rounded-lg p-2 ring-1 ring-primary-300 hover:bg-primary-50 text-default cursor-pointer"
                onClick={() => setOpen(v => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-primary-200/50 bg-white/30 backdrop-blur-lg rounded-b-2xl">
            <div className="px-6 py-3 max-h-96 overflow-y-auto grid gap-2">
              {NAV_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  to={href}
                  className="py-2 px-3 rounded-lg hover:bg-white/30 transition-colors text-default font-medium cursor-pointer"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
              <div className="border-t border-primary-200/30 my-2"></div>
              {MORE_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  to={href}
                  className="py-2 px-3 rounded-lg hover:bg-white/30 transition-colors text-default font-medium cursor-pointer"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}