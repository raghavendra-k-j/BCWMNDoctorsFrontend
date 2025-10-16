import { Heart, Mail, MapPin, Phone, Shield, Stethoscope } from "lucide-react";
import { appEnv } from "../../../../core/config/app-env";
import { useSiteHomeStore } from "../context";
import { SECTION_ID_DOCTORS, SECTION_ID_SERVICES } from "../const";

function FooterBackground() {
  return (
    <>
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 20px 20px, #3b82f6 1px, transparent 1px),
            radial-gradient(circle at 60px 60px, #10b981 1px, transparent 1px),
            linear-gradient(45deg, #6b7280 1px, transparent 1px),
            linear-gradient(-45deg, #4b5563 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 20px 20px, 20px 20px'
        }} />
      </div>

      <div className="absolute inset-0 opacity-8">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='20' viewBox='0 0 100 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0,10 Q25,5 50,10 T100,10' stroke='%236b7280' stroke-width='0.5' fill='none'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 40px'
        }} />
      </div>

      <div className="absolute inset-0 opacity-15">
        <Heart size={56} className="absolute top-20 left-20 text-blue-300" />
        <Stethoscope size={48} className="absolute top-40 right-32 text-green-300" />
        <Shield size={52} className="absolute bottom-32 left-40 text-blue-400" />
        <Heart size={44} className="absolute bottom-20 right-24 text-green-400" />
        <Stethoscope size={40} className="absolute top-2/3 left-1/3 text-blue-300" />
        <Shield size={46} className="absolute top-1/4 right-1/4 text-green-300" />
      </div>
    </>
  );
}

function FooterAbout() {
  return (
    <div>
      <h3 className="text-lg font-semibold text-white mb-3">About {appEnv.brandName}</h3>
      <p className="text-sm leading-relaxed">
        Leading maternity and women's healthcare center providing comprehensive care
        from preconception to postpartum. Committed to excellence in obstetric and
        gynecological services.
      </p>
    </div>
  );
}

function FooterContact() {
  const { contactInfo } = useSiteHomeStore();
  return (
    <div>
      <h3 className="text-lg font-semibold text-white mb-3">Contact Us</h3>
      <div className="space-y-3">
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 hover:bg-white/15 transition-colors">
          <Mail size={18} className="text-blue-400 flex-shrink-0" />
          <a href={`mailto:${appEnv.defaultContactEmail}`} className="hover:text-white transition-colors text-sm">
            {appEnv.defaultContactEmail}
          </a>
        </div>
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 hover:bg-white/15 transition-colors">
          <Phone size={18} className="text-blue-400 flex-shrink-0" />
          <a href={`tel:${contactInfo.contactPhone}`} className="hover:text-white transition-colors text-sm">
            {contactInfo.contactPhone.slice(1)}
          </a>
        </div>
        <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 hover:bg-white/15 transition-colors">
          <MapPin size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div>{appEnv.address.line1}</div>
            <div>{appEnv.address.line2}</div>
            <div>{appEnv.address.city}, {appEnv.address.state} {appEnv.address.pincode}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FooterQuickLinks() {
  const { contactInfo } = useSiteHomeStore();
  return (
    <div>
      <h3 className="text-lg font-semibold text-white mb-3">Quick Links</h3>
      <div className="space-y-2 mb-4">
        <a href={`#${SECTION_ID_SERVICES}`} className="block text-sm hover:text-white transition-colors">Our Services</a>
        <a href={`#${SECTION_ID_DOCTORS}`} className="block text-sm hover:text-white transition-colors">Our Doctors</a>
      </div>

      <a
        href={`tel:${contactInfo.bookingPhone}`}
        className="inline-flex flex-col items-center gap-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-lg text-base font-medium transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        <div className="flex items-center gap-2">
          <Phone size={18} className="flex-shrink-0" />
          <span>Call us to book</span>
        </div>
        <div className="text-base font-bold">{contactInfo.bookingPhone.slice(1)}</div>
      </a>
    </div>
  );
}

function FooterCopyright() {
  return (
    <div className="border-t border-slate-700 pt-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-sm">
          <p>© {new Date().getFullYear()} {appEnv.brandName}. All rights reserved.</p>
          <p className="text-slate-400 mt-1">Designed and developed by <a href={appEnv.developerBrandingURL} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{appEnv.developerBrandingName}</a></p>
        </div>
        <div className="flex gap-6 text-sm">
          <a href={appEnv.legalLinks.privacyPolicy} className="hover:text-white transition-colors">Privacy Policy</a>
          <a href={appEnv.legalLinks.termsOfService} className="hover:text-white transition-colors">Terms of Service</a>
          <a href={appEnv.legalLinks.refundPolicy} className="hover:text-white transition-colors">Refund Policy</a>
        </div>
      </div>
    </div>
  );
}

export function Footer() {
  const { contactInfo } = useSiteHomeStore();
  return (
    <footer className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-slate-300 py-12 overflow-hidden">
      <FooterBackground />
      <div className="relative z-10 container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <FooterAbout />
          <FooterContact />
          <FooterQuickLinks />
        </div>
        <FooterCopyright />
      </div>
    </footer>
  );
}