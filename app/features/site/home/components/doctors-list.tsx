import { Heart } from "lucide-react";
import { SectionHeader } from "./section-header";
import { useSiteHomeStore } from "../context";
import { SECTION_ID_DOCTORS } from "../const";
import type { Doctor } from "@/domain/site/models/site-models";

export function DoctorsList() {
  const { doctors } = useSiteHomeStore();
  return (
    <section id={SECTION_ID_DOCTORS} className="py-12 lg:py-16 bg-gradient-to-b from-white via-slate-50 to-white">
      <div className="container mx-auto px-4">
        <SectionHeader
          badgeIcon={Heart}
          badgeText="Meet Our Experts"
          badgeBgGradient="from-emerald-100 to-teal-100"
          badgeTextColor="text-emerald-800"
          badgeBorderColor="border-emerald-200"
          badgeIconColor="text-emerald-600"
          title="Experienced Medical Professionals"
          titleGradient="from-slate-800 via-emerald-800 to-teal-800"
          subtitle="Our team of qualified doctors brings years of experience and expertise in women's healthcare and obstetrics"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {doctors.map((doctor: Doctor, index: number) => {
            return (
              <div key={doctor.name} className="group">
                <div className="relative overflow-hidden rounded-xl shadow-lg bg-white transition-transform duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
                  <img
                    src={doctor.image_url}
                    alt={doctor.name}
                    className="w-full h-80 object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <h3 className="text-xl font-bold mb-2">{doctor.name}</h3>
                    <p className="text-sm font-medium mb-1 text-gray-200">{doctor.category}</p>
                    <p className="text-xs text-gray-300">{doctor.qualification}</p>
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