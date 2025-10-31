import { Star } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { useSiteHomeStore } from "../context";
import { SectionHeader } from "./section-header";

export function Testimonials() {
  const store = useSiteHomeStore();
  const { t } = useTranslation('site');
  const [avatarErrors, setAvatarErrors] = React.useState<Record<string, boolean>>({});
  const [expandedItems, setExpandedItems] = React.useState<Record<string, boolean>>({});

  const handleAvatarError = (name: string) => {
    setAvatarErrors(prev => ({ ...prev, [name]: true }));
  };

  const handleAvatarLoad = (name: string) => {
    setAvatarErrors(prev => ({ ...prev, [name]: false }));
  };

  const toggleExpanded = (name: string) => {
    setExpandedItems(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={14}
        className={`${i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
      />
    ));
  };

  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  const items = store.testimonials;
  return (
    <section id="testimonials" className="py-16 md:py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={Star}
          badgeText={t('testimonials_badge_text')}
          badgeBgGradient="from-yellow-100 to-amber-100"
          badgeTextColor="text-amber-800"
          badgeBorderColor="border-yellow-200"
          badgeIconColor="text-yellow-600"
          title={t('testimonials_title')}
          subtitle={t('testimonials_subtitle')}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {items.map((testimonial, index) => (
            <div key={testimonial.name} className="relative">
              {/* Notebook page title */}
              <div className="text-center mb-2">
                <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full border border-yellow-200">
                  {t('testimonials_patient_story', { number: index + 1 })}
                </span>
              </div>
              {/* Notebook paper */}
              <figure className="relative bg-white p-6 rounded-lg shadow-md border border-slate-200 overflow-hidden flex flex-col"
                style={{
                  backgroundImage: `
                    linear-gradient(#fef3c7 1px, transparent 1px)
                  `,
                  backgroundSize: '100% 24px',
                  backgroundPosition: '0 20px'
                }}>
                {/* Content */}
                <div className="relative z-10 flex-1 flex flex-col">
                  <div className="flex items-center gap-1 mb-3">
                    {renderStars(testimonial.rating)}
                  </div>
                  <blockquote className="text-slate-800 leading-relaxed mb-4 text-sm relative flex-1" style={{ fontFamily: 'cursive' }}>
                    <span className="absolute -top-2 -left-2 text-lg text-yellow-600 font-serif">"</span>
                    {expandedItems[testimonial.name] ? testimonial.text : truncateText(testimonial.text)}
                    <span className="absolute -bottom-2 -right-2 text-lg text-yellow-600 font-serif">"</span>
                  </blockquote>
                  {testimonial.text.length > 150 && (
                    <button
                      onClick={() => toggleExpanded(testimonial.name)}
                      className="text-yellow-600 hover:text-yellow-700 text-sm font-medium mb-3 self-start"
                    >
                      {expandedItems[testimonial.name] ? t('testimonials_read_less') : t('testimonials_read_more')}
                    </button>
                  )}
                  <div className="flex items-center gap-3 pt-3 border-t border-yellow-200 mt-auto">
                    <div className="relative">
                      <img
                        src={testimonial.img}
                        alt={`${testimonial.name} avatar`}
                        className={`h-10 w-10 rounded-full object-cover ring-2 ring-yellow-200 ${avatarErrors[testimonial.name] ? 'bg-neutral-200' : ''}`}
                        loading="lazy"
                        onError={() => handleAvatarError(testimonial.name)}
                        onLoad={() => handleAvatarLoad(testimonial.name)}
                      />
                    </div>
                    <div>
                      <figcaption className="font-semibold text-slate-900 text-sm">{testimonial.name}</figcaption>
                      <div className="text-xs text-yellow-700">{t('testimonials_verified_patient')}</div>
                    </div>
                  </div>
                </div>
              </figure>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <div className="inline-flex items-center gap-2 text-sm text-yellow-800 bg-yellow-100 px-4 py-2 rounded-full border border-yellow-300">
            <div className="flex items-center gap-1">
              {renderStars(5)}
            </div>
            <span className="font-medium">{t('testimonials_rating_summary', { rating: '4.9', count: 500 })}</span>
          </div>
        </div>
      </div>
    </section>
  );
}