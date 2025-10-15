import React from "react";
import { SiteHomeContext } from "./context";
import { SiteHomeStore } from "./store";
import { Navbar } from "./components/navbar";
import { HeroView } from "./components/hero-view";
import { ServicesGrid } from "./components/services-grid";
import { DoctorsList } from "./components/doctors-list";
import { Testimonials } from "./components/testimonials";
import { Footer } from "./components/footer";

export default function SiteHomePage() {
  const storeRef = React.useRef<SiteHomeStore | null>(null);
  if (!storeRef.current) storeRef.current = new SiteHomeStore();

  return (
    <SiteHomeContext.Provider value={storeRef.current}>
      <div className="h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50 text-slate-900 overflow-y-auto" style={{scrollBehavior: 'smooth'}}>
        <Navbar />
        <HeroView />
        <ServicesGrid />
        <DoctorsList />
        <Testimonials />
        <Footer />
      </div>
    </SiteHomeContext.Provider>
  );
}
