import { ChevronRight,Mail, MapPin, Phone } from "lucide-react";
import { facilityConfig } from "@/core/config/facility-config";
import { SECTION_ID_DOCTORS, SECTION_ID_SERVICES } from "../../home/const";
import { useSiteStore } from "@/features/site-shell/context";
import { useTranslation } from "react-i18next";
import { patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { adminLoginRoute } from "@/features/shared/routes/auth-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { NEW_APPOINTMENT_PATH } from "@/routes/admin-patient-routes";
import { Link } from "react-router";

function FooterBackground() {
  return (
    <>
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 20px 20px, var(--color-primary-500) 1px, transparent 1px),
            radial-gradient(circle at 60px 60px, var(--color-success-500) 1px, transparent 1px),
            linear-gradient(45deg, var(--color-neutral-500) 1px, transparent 1px),
            linear-gradient(-45deg, var(--color-neutral-600) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 20px 20px, 20px 20px'
        }} />
      </div>

      <div className="absolute inset-0 opacity-8">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='20' viewBox='0 0 100 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0,10 Q25,5 50,10 T100,10' stroke='var(--color-neutral-500)' stroke-width='0.5' fill='none'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 40px'
        }} />
      </div>
    </>
  );
}

function FooterAbout() {
  const { t } = useTranslation('site');
  return (
    <div>
      <h3 className="text-base font-semibold text-blue-200 mb-2">{t('footer.about.title', { brandName: facilityConfig.brandName })}</h3>
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
        <p className="text-sm leading-relaxed text-slate-300">
          {t('footer.about.description', { brandName: facilityConfig.brandName })}
        </p>
      </div>
    </div>
  );
}

function FooterContact() {
  const { contactInfo } = useSiteStore();
  const { t } = useTranslation('site');
  return (
    <div>
      <h3 className="text-base font-semibold text-blue-200 mb-2">{t('footer.contact.title')}</h3>
      <div className="space-y-2">
        <a
          href={`mailto:${facilityConfig.defaultContactEmail}`}
          className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg p-2 hover:bg-white/15 transition-colors"
        >
          <Mail size={16} className="text-primary-400 shrink-0" />
          <span className="hover:text-blue-200 transition-colors text-sm text-slate-300">
            {facilityConfig.defaultContactEmail}
          </span>
        </a>
        <a
          href={`tel:${contactInfo.contactPhone}`}
          className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg p-2 hover:bg-white/15 transition-colors"
        >
          <Phone size={16} className="text-primary-400 shrink-0" />
          <span className="hover:text-blue-200 transition-colors text-sm text-slate-300">
            {contactInfo.contactPhone.slice(1)}
          </span>
        </a>
        <div className="flex items-start gap-2 bg-white/10 backdrop-blur-sm rounded-lg p-2 hover:bg-white/15 transition-colors">
          <MapPin size={16} className="text-primary-400 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-300">
            <div>{facilityConfig.address.line1}</div>
            <div>{facilityConfig.address.line2}</div>
            <div>{facilityConfig.address.city}, {facilityConfig.address.state} {facilityConfig.address.pincode}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FooterQuickLinks() {
  const { t } = useTranslation('site');
  return (
    <div>
      <h3 className="text-base font-semibold text-blue-200 mb-2">{t('footer.links.title')}</h3>
      <div className="space-y-1">
        <a href={siteHomeRoute} className="flex items-center gap-2 text-sm hover:text-blue-200 transition-colors text-slate-300">
          <ChevronRight size={14} className="shrink-0" />
          <span>{t('footer.links.home')}</span>
        </a>
        <a href={`${siteHomeRoute}#${SECTION_ID_SERVICES}`} className="flex items-center gap-2 text-sm hover:text-blue-200 transition-colors text-slate-300">
          <ChevronRight size={14} className="shrink-0" />
          <span>{t('footer.links.services')}</span>
        </a>
        <a href={`${siteHomeRoute}#${SECTION_ID_DOCTORS}`} className="flex items-center gap-2 text-sm hover:text-blue-200 transition-colors text-slate-300">
          <ChevronRight size={14} className="shrink-0" />
          <span>{t('footer.links.doctors')}</span>
        </a>
        <a href={patientLoginRoute} className="flex items-center gap-2 text-sm hover:text-blue-200 transition-colors text-slate-300">
          <ChevronRight size={14} className="shrink-0" />
          <span>{t('nav.patient.login')}</span>
        </a>
        <a href={adminLoginRoute} className="flex items-center gap-2 text-sm hover:text-blue-200 transition-colors text-slate-300">
          <ChevronRight size={14} className="shrink-0" />
          <span>{t('nav.admin.login')}</span>
        </a>
      </div>
    </div>
  );
}

function FooterCTA() {
  const { contactInfo } = useSiteStore();
  const { t } = useTranslation('site');
  return (
    <div>
      <h3 className="text-base font-semibold text-blue-200 mb-2">{t('footer.cta.title')}</h3>
      <Link
            to={NEW_APPOINTMENT_PATH}
            className="inline-flex items-center gap-2 bg-linear-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
          >
            {t('footer.book.button', { phone: contactInfo.bookingDisplayPhone })}
          </Link>
    </div>
  );
}

function FooterCopyright() {
  const { t } = useTranslation('site');
  return (
    <div className="border-t border-neutral-700 pt-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-3">
        <div className="text-base text-slate-200">
          <p>{t('footer.copyright', { year: new Date().getFullYear(), brandName: facilityConfig.brandName })}</p>
          <p className="text-slate-400 mt-1">{t('footer.developed')} <a href={facilityConfig.developerBrandingURL} target="_blank" rel="noopener noreferrer" className="hover:text-blue-200 transition-colors">{facilityConfig.developerBrandingName}</a></p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-slate-400">
          <a href={facilityConfig.legalLinks.privacyPolicy} className="hover:text-primary-50 transition-colors">{t('footer.privacy')}</a>
          <a href={facilityConfig.legalLinks.termsOfService} className="hover:text-primary-50 transition-colors">{t('footer.terms')}</a>
          <a href={facilityConfig.legalLinks.refundPolicy} className="hover:text-primary-50 transition-colors">{t('footer.refund')}</a>
          <a href={facilityConfig.legalLinks.aboutUs} className="hover:text-primary-50 transition-colors">{t('footer.about')}</a>
          <a href={facilityConfig.legalLinks.contactUs} className="hover:text-primary-50 transition-colors">{t('footer.contact')}</a>
        </div>
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative bg-linear-to-br from-neutral-900 via-neutral-800 to-neutral-700 text-slate-300 py-8 overflow-hidden">
      <FooterBackground />
      <div className="relative z-10 container mx-auto px-4">
        <div className="grid lg:grid-cols-4 gap-6 mb-6">
          <FooterAbout />
          <FooterContact />
          <FooterQuickLinks />
          <FooterCTA />
        </div>
        <FooterCopyright />
      </div>
    </footer>
  );
}