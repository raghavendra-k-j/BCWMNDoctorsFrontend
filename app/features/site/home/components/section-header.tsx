import React from "react";

interface SectionHeaderProps {
  badgeIcon?: React.ComponentType<{ size?: number; className?: string }>;
  badgeText?: string;
  badgeBgGradient?: string;
  badgeTextColor?: string;
  badgeBorderColor?: string;
  badgeIconColor?: string;
  title: string;
  subtitle?: string;
  titleGradient?: string;
  titleTextColor?: string;
}

export function SectionHeader({
  badgeIcon: Icon,
  badgeText,
  badgeBgGradient = "from-indigo-100 to-purple-100",
  badgeTextColor = "text-indigo-800",
  badgeBorderColor = "border-indigo-200",
  badgeIconColor = "text-indigo-600",
  title,
  subtitle,
  titleGradient,
  titleTextColor = "text-slate-900",
}: SectionHeaderProps) {
  return (
    <div className="text-center mb-12">
      {badgeText && Icon && (
        <div className={`inline-flex items-center gap-3 bg-gradient-to-r ${badgeBgGradient} px-6 py-3 rounded-full border ${badgeBorderColor} mb-4`}>
          <Icon size={20} className={badgeIconColor} />
          <span className={`text-sm font-semibold ${badgeTextColor} uppercase tracking-wide`}>{badgeText}</span>
        </div>
      )}
      <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold ${titleGradient ? `bg-gradient-to-r ${titleGradient} bg-clip-text text-transparent` : titleTextColor} mb-4`}>
        {title}
      </h2>
      {subtitle && (
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}