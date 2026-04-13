import type { Doctor } from "@/domain/site/models/site-models";
import { UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SECTION_ID_DOCTORS } from "../const";
import { useSiteHomeStore } from "../context";
import { SectionHeader } from "./section-header";

/**
 * Classic Doctor Card - Image with text below using design tokens
 */
function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <div className="group h-full">
      <div className="overflow-hidden rounded-xl shadow-md bg-surface border border-default transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-full flex flex-col">
        <img
          src={doctor.imageUrl}
          alt={doctor.name}
          className="w-full h-80 object-cover shrink-0"
        />
        <div className="p-4 space-y-2 grow">
          <h3 className="text-lg font-semibold text-strong">{doctor.name}</h3>
          {doctor.specialization && (
            <p className="text-sm text-secondary line-clamp-2">{doctor.specialization}</p>
          )}
          <p className="text-sm text-tertiary line-clamp-2">{doctor.qualification}</p>
        </div>
      </div>
    </div>
  );
}

export function DoctorsList() {
  const { doctors } = useSiteHomeStore();
  const { t } = useTranslation('site');

  return (
    <section
      id={SECTION_ID_DOCTORS}
      className="scroll-mt-36 lg:scroll-mt-24 py-12 lg:py-16 bg-linear-to-b from-white via-slate-50 to-white"
    >
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={UserRound}
          badgeText={t('doctors.badge')}
          badgeBgGradient="from-emerald-100 to-teal-100"
          badgeTextColor="text-emerald-800"
          badgeBorderColor="border-emerald-200"
          badgeIconColor="text-emerald-600"
          title={t('doctors.title')}
          titleGradient="from-slate-800 via-emerald-800 to-teal-800"
          subtitle={t('doctors.subtitle')}
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {doctors.map((doctor: Doctor) => (
            <DoctorCard key={doctor.name} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}
