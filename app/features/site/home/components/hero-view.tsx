import React from "react";
import { Shield, Clock, Phone, Mic, MicOff, Camera, Battery, Wifi, Signal, CheckCircle } from "lucide-react";
import { useSiteHomeStore } from "../context";

export function HeroView() {
  const { contactInfo } = useSiteHomeStore();
  return (
    <section id="hero" className="relative isolate overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 text-slate-900" aria-label="Online Consultation">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 sm:py-4 lg:py-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-3 text-center lg:text-left order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight leading-tight lg:leading-none mb-4 lg:mb-3">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500">
                  Consult India's Best Doctors
                </span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500">
                  From Your Home
                </span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-slate-600 mb-6 sm:mb-8 lg:mb-6 max-w-2xl mx-auto lg:mx-0 leading-relaxed px-2 sm:px-0">
                Consult experienced doctors from top Indian medical colleges through secure video calls from your home.
                Get personalized treatment, prescriptions, and follow-up care with the convenience of telemedicine.
              </p>

              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 sm:gap-4 mb-6 sm:mb-4">
                <a
                  href={`tel:${contactInfo.bookingPhone}`}
                  className="inline-flex items-center gap-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
                >
                  <Phone size={20} className="sm:w-6 sm:h-6" />
                  <div className="text-left">
                    <div className="text-xs sm:text-sm opacity-90">Call to Book Appointment</div>
                    <div className="font-bold text-sm sm:text-base">{contactInfo.bookingPhone.slice(1)}</div>
                  </div>
                </a>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-2 sm:gap-4 mb-6 sm:mb-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold border border-emerald-200">
                  <Shield size={14} className="sm:w-4 sm:h-4" />
                  Secured
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-50 to-blue-50 text-sky-700 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold border border-sky-200">
                  <CheckCircle size={14} className="sm:w-4 sm:h-4" />
                  Verified Doctors
                </span>
              </div>
            </div>

            <div className="lg:col-span-2 text-center lg:text-right order-1 lg:order-2">
              <div className="relative">
                <div className="relative mx-auto lg:ml-auto lg:mr-0 w-64 sm:w-72 lg:w-80 xl:w-96 h-[30rem] sm:h-[32rem] lg:h-[32rem] xl:h-[36rem]">
                  <div className="relative bg-slate-800 rounded-[2rem] sm:rounded-[2.5rem] p-2 shadow-2xl border border-slate-700 h-full">
                    <div className="bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem] p-1 h-full">
                      <div className="relative bg-slate-800 rounded-[1rem] sm:rounded-[1.5rem] overflow-hidden h-full">
                        <div className="absolute top-0 left-0 right-0 h-7 sm:h-8 bg-slate-900/90 flex items-center justify-between px-3 sm:px-4 z-10">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-xs text-white font-medium">Dr. Sharma</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Signal size={10} className="sm:w-3 sm:h-3" />
                            <Wifi size={10} className="sm:w-3 sm:h-3" />
                            <Battery size={12} className="sm:w-3.5 sm:h-3.5" />
                            <span className="text-xs text-white">12:34</span>
                          </div>
                        </div>

                        <div className="absolute top-7 sm:top-8 left-0 right-0 h-5 sm:h-6 bg-gradient-to-b from-slate-900/80 to-transparent z-10"></div>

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
                          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-colors">
                            <MicOff size={16} className="sm:w-5 sm:h-5" />
                          </div>
                          <div className="w-14 h-12 sm:w-16 sm:h-14 bg-red-500 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors">
                            <Phone size={16} className="sm:w-5 sm:h-5 rotate-[135deg] text-white" />
                          </div>
                          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-colors">
                            <Camera size={16} className="sm:w-5 sm:h-5" />
                          </div>
                        </div>

                        <a
                          href={`tel:${contactInfo.bookingPhone}`}
                          className="absolute top-16 sm:top-20 left-1/2 transform -translate-x-1/2"
                        >
                          <div className="bg-black/50 backdrop-blur-sm rounded-lg px-6 py-3 border border-white/20 hover:bg-black/60 transition-colors min-w-[200px] sm:min-w-[220px]">
                            <div className="text-center space-y-1">
                              <div className="text-white text-xs sm:text-sm font-semibold leading-tight">Call to book appointment</div>
                              <div className="text-white text-base sm:text-lg font-bold leading-tight">{contactInfo.bookingPhone.slice(1)}</div>
                            </div>
                          </div>
                        </a>
                      </div>
                    </div>

                    <div className="absolute top-10 sm:top-12 left-1/2 transform -translate-x-1/2 w-12 sm:w-16 h-2 bg-slate-700 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}