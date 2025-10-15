import { Heart } from "lucide-react";
import { SectionHeader } from "./section-header";
import { useSiteHomeStore } from "../context";

interface Doctor {
  name: string;
  profile_url: string;
  image_url: string;
  qualification: string;
  category: string;
}

export function DoctorsList() {
  const { doctors } = useSiteHomeStore();
  return (
    <section id="team" className="py-12 lg:py-16 bg-gradient-to-b from-white via-slate-50 to-white">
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
                <div className="relative mx-auto w-64 sm:w-72 h-[30rem] sm:h-[32rem]">
                  <div className="relative bg-slate-800 rounded-[2rem] p-2 shadow-2xl border border-slate-700 h-full cursor-pointer" onClick={() => window.location.hash = '#hero'}>
                    <div className="bg-slate-900 rounded-[1.5rem] p-1 h-full">
                      <div className="relative bg-slate-800 rounded-[1rem] overflow-hidden h-full">
                        <img
                          src={doctor.image_url}
                          alt={doctor.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 to-transparent p-4 text-white">
                          <h3 className="text-xl font-bold mb-2 leading-tight">{doctor.name}</h3>
                          <p className="text-sm font-medium mb-1 text-gray-200">{doctor.category}</p>
                          <p className="text-xs text-gray-300 leading-relaxed">{doctor.qualification}</p>
                        </div>
                        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-white/30 rounded-full"></div>
                      </div>
                    </div>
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