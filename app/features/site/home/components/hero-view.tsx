import { Battery, Calendar, Camera, CheckCircle, Lock, MicOff, Phone, Signal, Wifi } from "lucide-react";
import { Link } from "react-router";
import { useSiteHomeStore } from "../context";
import { patientLoginRoute } from "@/features/shared/routes/patient-auth-routes";
import { useTranslation } from "react-i18next";

function HeroLeftContent() {
  const { contactInfo } = useSiteHomeStore();
  const { t } = useTranslation('site');

  return (
    <>
      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-5xl font-black tracking-tight leading-tight lg:leading-none mb-4 lg:mb-3">
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500">
          {t('hero_title')}
        </span>
      </h1>

      <p className="text-base sm:text-lg md:text-xl text-secondary mb-6 sm:mb-8 lg:mb-6 max-w-2xl mx-auto lg:mx-0 leading-relaxed px-2 sm:px-0">
        {t('hero_subtitle')}
      </p>

      <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 mb-6 sm:mb-4">
        <a
          href={`tel:${contactInfo.bookingPhone}`}
          className="flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-xl"
        >
          <Phone size={20} className="sm:w-6 sm:h-6" />
          <div className="text-left">
            <div className="text-xs sm:text-sm opacity-90">{t('hero_book_video_button_title')}</div>
            <div className="font-bold text-sm sm:text-base">{contactInfo.bookingDisplayPhone}</div>
          </div>
        </a>

        <Link
          to={patientLoginRoute}
          className="flex items-center justify-center gap-3 bg-white hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 border-2 border-emerald-500 hover:border-emerald-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Calendar size={20} className="sm:w-6 sm:h-6" />
          <div className="text-left">
            <div className="text-xs sm:text-sm opacity-90">{t('hero_view_appointments_button_title')}</div>
            <div className="font-bold text-sm sm:text-base">{t('hero_view_appointments_button_subtitle')}</div>
          </div>
        </Link>
      </div>

      <div className="flex flex-wrap justify-center lg:justify-start gap-2 sm:gap-4 mb-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-50 to-blue-50 text-sky-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold border border-sky-200">
          <Lock size={14} className="sm:w-4 sm:h-4" />
          {t('hero_badge_secure')}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold border border-indigo-200">
          <CheckCircle size={14} className="sm:w-4 sm:h-4" />
          {t('hero_badge_certified')}
        </span>
      </div>

      <div className="flex justify-center lg:justify-start">
        <p className="text-xs sm:text-sm text-tertiary px-2 sm:px-0">
          <span className="font-medium">{t('hero_perfect_for')}</span> {t('hero_perfect_for_items')}
        </p>
      </div>
    </>
  );
}

function MobileDeviceMockup() {
  const { contactInfo } = useSiteHomeStore();
  const { t } = useTranslation('site');

  return (
    <div className="relative">
      <div className="relative mx-auto lg:ml-auto lg:mr-0 w-64 sm:w-80 lg:w-80 xl:w-80 h-[30rem] sm:h-[32rem] lg:h-[32rem] xl:h-[36rem]">
        <div className="relative bg-slate-800 rounded-[2rem] sm:rounded-[2.5rem] p-2 shadow-2xl border border-slate-700 h-full">
          <div className="bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem] p-1 h-full">
            <div className="relative bg-slate-800 rounded-[1rem] sm:rounded-[1.5rem] overflow-hidden h-full">
              <div className="absolute top-0 left-0 right-0 h-6 sm:h-7 bg-gradient-to-b from-slate-900/40 to-transparent flex items-center justify-between px-3 sm:px-4 z-10 pointer-events-none">
                <div></div>
                <div className="flex items-center gap-1">
                  <Signal size={10} className="sm:w-3 sm:h-3 text-white" />
                  <Wifi size={10} className="sm:w-3 sm:h-3 text-white" />
                  <Battery size={12} className="sm:w-3.5 sm:h-3.5 text-white" />
                </div>
              </div>

              <video
                src="/videos/doctor-video.mp4"
                className="w-full h-full object-cover object-top"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />

              <div className="absolute bottom-16 sm:bottom-20 left-3 sm:left-4 right-3 sm:right-4 flex justify-center gap-4 sm:gap-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30">
                  <MicOff size={16} className="sm:w-5 sm:h-5" />
                </div>
                <div className="w-14 h-12 sm:w-16 sm:h-14 bg-red-500 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600">
                  <Phone size={16} className="sm:w-5 sm:h-5 rotate-[135deg] text-white" />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30">
                  <Camera size={16} className="sm:w-5 sm:h-5" />
                </div>
              </div>

              <a
                href={`tel:${contactInfo.bookingPhone}`}
                className="absolute top-14 sm:top-14 left-1/2 transform -translate-x-1/2 z-20"
              >
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-6 py-3 border border-white/20 hover:bg-black/60 min-w-[200px] sm:min-w-[220px]">
                  <div className="text-center space-y-1">
                    <div className="text-white text-xs sm:text-sm font-semibold leading-tight">{t('hero_call_to_schedule')}</div>
                    <div className="text-white text-base sm:text-lg font-bold leading-tight">{contactInfo.bookingDisplayPhone}</div>
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="absolute bottom-2 sm:bottom-3 left-1/2 transform -translate-x-1/2 w-12 sm:w-16 h-2 bg-slate-700/40 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}

export function HeroView() {
  const { t } = useTranslation('site');

  return (
    <section id="hero" className="relative isolate overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 text-default pt-28 sm:pt-24" aria-label={t('hero_section_aria_label')}>
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 sm:py-4 lg:py-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-3 text-center lg:text-left">
              <HeroLeftContent />
            </div>
            <div className="lg:col-span-2 text-center lg:text-right">
              <MobileDeviceMockup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
