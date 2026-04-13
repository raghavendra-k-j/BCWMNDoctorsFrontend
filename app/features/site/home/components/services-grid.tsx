import { Activity, Baby, Calendar, Droplets, Dumbbell, Flame, Heart, HeartPulse, Sparkles, Stethoscope, UserRound } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { SECTION_ID_SERVICES } from "../const";
import { useSiteHomeStore } from "../context";
import { SectionHeader } from "./section-header";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  HeartPulse,
  Baby,
  Stethoscope,
  Calendar,
  Activity,
  Droplets,
  UserRound,
  Flame,
  Heart,
  Dumbbell,
  Sparkles,
};

export function ServicesGrid() {
  const { services } = useSiteHomeStore();
  const { t } = useTranslation('site');
  return (
    <section
      id={SECTION_ID_SERVICES}
      className="scroll-mt-36 lg:scroll-mt-24 py-12 lg:py-16 bg-linear-to-b from-white via-slate-50 to-white"
    >
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={Stethoscope}
          badgeText={t('services.badge')}
          badgeBgGradient="from-indigo-100 to-purple-100"
          badgeTextColor="text-indigo-800"
          badgeBorderColor="border-indigo-200"
          badgeIconColor="text-indigo-600"
          title={t('services.title')}
          titleGradient="from-slate-800 via-indigo-800 to-purple-800"
          subtitle={t('services.subtitle')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {services.map(({ title, description, iconName, iconColor }, index) => {
            const Icon = ICON_MAP[iconName] || Heart;
            const stickyColors = [
              'bg-yellow-100',
              'bg-pink-100',
              'bg-blue-100',
              'bg-green-100',
              'bg-orange-100',
              'bg-purple-100',
              'bg-red-100',
              'bg-indigo-100',
              'bg-teal-100',
              'bg-rose-100',
              'bg-cyan-100',
              'bg-emerald-100'
            ];
            const textColors = [
              'text-yellow-900',
              'text-pink-900',
              'text-blue-900',
              'text-green-900',
              'text-orange-900',
              'text-purple-900',
              'text-red-900',
              'text-indigo-900',
              'text-teal-900',
              'text-rose-900',
              'text-cyan-900',
              'text-emerald-900'
            ];
            const bgColor = stickyColors[index % stickyColors.length];
            const titleColor = textColors[index % textColors.length];

            return (
              <div
                key={title}
                className={`group ${bgColor} p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 transform-gpu relative`}
                style={{
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }}
              >
                <div className="absolute top-0 right-0 w-8 h-8 bg-linear-to-bl from-white/20 to-transparent rounded-bl-2xl"></div>

                <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-black/5 rounded-lg"></div>

                <div className="flex flex-col space-y-4 relative z-10">
                  <div className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-md">
                    <Icon size={20} className={`${iconColor} drop-shadow-sm`} />
                  </div>

                  <div className="space-y-2">
                    <h3 className={`text-lg font-bold leading-tight ${titleColor}`}>
                      {title}
                    </h3>
                    <p className="text-base text-slate-700 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
