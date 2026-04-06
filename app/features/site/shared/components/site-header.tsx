import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { MobileRefreshButton } from "@/features/shared/components/mobile-refresh-button";
import { useSiteStore } from "@/features/site-shell/context";
import { useSessionStore } from "@/features/session/context";
import { SiteUserProfile } from "./site-user-profile";
import { ChevronDown, Menu, X } from "lucide-react";
import { observer } from "mobx-react-lite";
import React from "react";
import { Link } from "react-router";
import { NEW_APPOINTMENT_PATH } from "@/routes/admin-patient-routes";
import { useTranslation } from "react-i18next";
import { SECTION_ID_DOCTORS, SECTION_ID_SERVICES } from "../../home/const";
import { facilityConfig } from "@/core/config/facility-config";
import { adminLoginRoute, patientLoginRoute } from "@/features/shared/routes/auth-routes";

type NavLinkItem = {
  label: string;
  href: string;
  type: "href" | "route";
};

export const SiteHeader = observer(function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const { contactInfo } = useSiteStore();
  const sessionStore = useSessionStore();
  const { t } = useTranslation('site');

  const isLoggedIn = sessionStore.isLoggedIn;

  // Close dropdowns when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreOpen && !(event.target as Element).closest('.more-dropdown')) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [moreOpen]);

  // Nav links - login buttons are handled by SiteUserProfile
  const NAV_LINKS: NavLinkItem[] = [
    { label: t('nav.services'), href: `/#${SECTION_ID_SERVICES}`, type: "route" },
    { label: t('nav.doctors'), href: `/#${SECTION_ID_DOCTORS}`, type: "route" },
  ];

  const MORE_LINKS: NavLinkItem[] = [
    { label: t('nav.about'), href: facilityConfig.legalLinks.aboutUs, type: "route" },
    { label: t('nav.privacy'), href: facilityConfig.legalLinks.privacyPolicy, type: "route" },
    { label: t('nav.terms'), href: facilityConfig.legalLinks.termsOfService, type: "route" },
    { label: t('nav.refund'), href: facilityConfig.legalLinks.refundPolicy, type: "route" },
    { label: t('nav.contact'), href: facilityConfig.legalLinks.contactUs, type: "route" },
  ];

  const LOGIN_LINKS: NavLinkItem[] = [
    { label: t('nav.patientLogin'), href: patientLoginRoute, type: "route" },
    { label: t('nav.staffLogin'), href: adminLoginRoute, type: "route" },
  ];

  return (
    <header className="fixed top-0 z-40 w-full bg-white/60 backdrop-blur-md shadow-sm">
      {/* Mobile phone number header */}
      <div className="lg:hidden bg-linear-to-r from-primary-600 via-primary-700 to-primary-800 px-4 py-3">
        <div className="flex flex-col items-center gap-0.5">
          <Link
            to={NEW_APPOINTMENT_PATH}
            className="inline-flex items-center gap-2 text-on-primary hover:text-on-primary/90 transition font-semibold text-sm cursor-pointer"
          >
            {t('header.book.button', { phone: contactInfo.bookingDisplayPhone })}
          </Link>
          <a
            href={`tel:${contactInfo.bookingPhone}`}
            className="text-white hover:text-white/80 transition text-xs cursor-pointer"
          >
            Call Us At - {contactInfo.bookingPhone}
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <Link to="/"><BrandLogo imageClassName="h-10" textClassName="text-xl lg:text-2xl" /></Link>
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
                  {t('nav.more')}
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
              
              {/* User Profile or Login Links */}
              {isLoggedIn ? (
                <SiteUserProfile />
              ) : (
                <>
                  {LOGIN_LINKS.map(({ label, href }) => (
                    <Link
                      key={label}
                      to={href}
                      className="text-default hover:text-primary-600 hover:bg-primary-50 px-3 py-2 rounded-lg transition-all duration-200 font-medium cursor-pointer"
                    >
                      {label}
                    </Link>
                  ))}
                </>
              )}
              
              {NEW_APPOINTMENT_PATH && (
                <Link
                  to={NEW_APPOINTMENT_PATH}
                  className="ml-4 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-primary-600 via-primary-700 to-primary-800 px-5 py-2.5 text-on-primary font-semibold shadow-sm hover:shadow-md hover:from-primary-700 hover:via-primary-800 hover:to-primary-900 transition-all duration-300 transform hover:scale-105 text-sm border border-white/20 cursor-pointer"
                >
                  
                  {t('header.book.button', { phone: contactInfo.bookingDisplayPhone })}
                </Link>
              )}
            </nav>
            <div className="lg:hidden flex items-center gap-3">
              <MobileRefreshButton variant="light" />
              {/* Mobile User Profile - only show when logged in */}
              {isLoggedIn && <SiteUserProfile />}
              <button
                aria-label={t('nav.toggle')}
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
            <div className="px-6 py-3 max-h-[calc(100vh-8rem)] overflow-y-auto grid gap-2">
              {/* Login links at top - only show when not logged in */}
              {!isLoggedIn && (
                <>
                  {LOGIN_LINKS.map(({ label, href }) => (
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
                </>
              )}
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
});