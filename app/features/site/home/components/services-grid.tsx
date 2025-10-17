import React from "react";
import { HeartPulse, Baby, Stethoscope, Calendar, Activity, Droplets, UserRound, Flame, Heart, Dumbbell, Sparkles } from "lucide-react";
import { SectionHeader } from "./section-header";
import { useSiteHomeStore } from "../context";
import { SECTION_ID_SERVICES } from "../const";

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
  return (
    <section id={SECTION_ID_SERVICES} className="py-12 lg:py-16 bg-gradient-to-b from-white via-slate-50 to-white">
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={Sparkles}
          badgeText="What We Treat"
          badgeBgGradient="from-indigo-100 to-purple-100"
          badgeTextColor="text-indigo-800"
          badgeBorderColor="border-indigo-200"
          badgeIconColor="text-indigo-600"
          title="Complete Women's Healthcare Services"
          titleGradient="from-slate-800 via-indigo-800 to-purple-800"
          subtitle="Expert care for every health concern—from pregnancy and fertility to hormonal health and beyond"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {services.map(({ title, description, iconName, iconColor }, index) => {
            const Icon = ICON_MAP[iconName] || Heart;
            const stickyColors = [
              'bg-yellow-300',
              'bg-pink-300',
              'bg-blue-300',
              'bg-green-300',
              'bg-orange-300',
              'bg-purple-300',
              'bg-red-300',
              'bg-indigo-300',
              'bg-teal-300',
              'bg-rose-300',
              'bg-cyan-300',
              'bg-emerald-300'
            ];
            const bgColor = stickyColors[index % stickyColors.length];

            const rotations = ['rotate-1', '-rotate-1', 'rotate-2', '-rotate-2', 'rotate-1', '-rotate-1'];
            const rotation = rotations[index % rotations.length];

            return (
              <div
                key={title}
                className={`group ${bgColor} ${rotation} p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 transform-gpu relative`}
                style={{
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }}
              >
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-white/20 to-transparent rounded-bl-2xl"></div>

                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/5 rounded-lg"></div>

                <div className="flex flex-col space-y-4 relative z-10">
                  <div className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-md">
                    <Icon size={20} className={`${iconColor} drop-shadow-sm`} />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-800 leading-tight">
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