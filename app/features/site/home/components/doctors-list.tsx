import type { Doctor } from "@/domain/site/models/site-models";
import { UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SECTION_ID_DOCTORS } from "../const";
import { useSiteHomeStore } from "../context";
import { SectionHeader } from "./section-header";

/**
 * Modern Doctor Card - Image with overlay text
 */
function DoctorCardModern({ doctor }: { doctor: Doctor }) {
  return (
    <div className="group h-full">
      <div className="relative overflow-hidden rounded-xl shadow-lg bg-white transition-transform duration-300 hover:scale-102 hover:shadow-xl h-full flex flex-col">
        <img
          src={doctor.imageUrl}
          alt={doctor.name}
          className="w-full h-80 object-cover flex-shrink-0"
        />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h3 className="text-xl font-bold mb-2">{doctor.name}</h3>
          <p className="text-sm font-medium mb-1 text-gray-200 line-clamp-2">{doctor.qualification}</p>
          {doctor.specialization && (
            <p className="text-xs text-gray-300 line-clamp-2">{doctor.specialization}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Classic Doctor Card - Image with text below using design tokens
 */
function DoctorCardClassic({ doctor }: { doctor: Doctor }) {
  return (
    <div className="group h-full">
      <div className="overflow-hidden rounded-xl shadow-md bg-surface border border-default transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-full flex flex-col">
        <img
          src={doctor.imageUrl}
          alt={doctor.name}
          className="w-full h-80 object-cover flex-shrink-0"
        />
        <div className="p-4 space-y-2 flex-grow">
          <h3 className="text-lg font-semibold text-strong">{doctor.name}</h3>
          <p className="text-sm text-secondary line-clamp-2">{doctor.qualification}</p>
          {doctor.specialization && (
            <p className="text-sm text-tertiary line-clamp-2">{doctor.specialization}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function DoctorsList() {
  const { doctors } = useSiteHomeStore();
  const { t } = useTranslation('site');
  
  // Toggle between 'modern' and 'classic' to switch card styles
  const cardStyle = 'classic' as 'modern' | 'classic';
  
  return (
    <section id={SECTION_ID_DOCTORS} className="py-12 lg:py-16 bg-gradient-to-b from-white via-slate-50 to-white">
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={UserRound}
          badgeText={t('doctors_badge_text')}
          badgeBgGradient="from-emerald-100 to-teal-100"
          badgeTextColor="text-emerald-800"
          badgeBorderColor="border-emerald-200"
          badgeIconColor="text-emerald-600"
          title={t('doctors_title')}
          titleGradient="from-slate-800 via-emerald-800 to-teal-800"
          subtitle={t('doctors_subtitle')}
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {doctors.map((doctor: Doctor) => {
            return cardStyle === 'modern' ? (
              <DoctorCardModern key={doctor.name} doctor={doctor} />
            ) : (
              <DoctorCardClassic key={doctor.name} doctor={doctor} />
            );
          })}
        </div>
      </div>
    </section>
  );
}