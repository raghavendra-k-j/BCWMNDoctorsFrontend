import { getContactInfo, getDoctors, getHomePageMeta, getServices, getTestimonials } from "@/domain/site/services/site-service";
import React from "react";
import { SiteFooter } from "../shared/components/site-footer";
import type { Route } from "./+types/page";
import { DoctorsList } from "./components/doctors-list";
import { HeroView } from "./components/hero-view";
import { ServicesGrid } from "./components/services-grid";
import { SiteHomeContext, useSiteHomeStore } from "./context";
import { SiteHomeStore } from "./store";

export async function loader() {
  console.info("SiteHomePage loader called");
  const [doctorsResult, contactInfoResult, servicesResult, testimonialsResult, homePageMetaResult] = await Promise.all([
    getDoctors(),
    getContactInfo(),
    getServices(),
    getTestimonials(),
    getHomePageMeta()
  ]);
  const doctors = doctorsResult.getOrThrow();
  const contactInfo = contactInfoResult.getOrThrow();
  const services = servicesResult.getOrThrow();
  const testimonials = testimonialsResult.getOrThrow();
  const homePageMeta = homePageMetaResult.getOrThrow();

  return {
    doctors,
    contactInfo,
    services,
    testimonials,
    homePageMeta
  };
}

export default function SiteHomePage({ loaderData }: Route.ComponentProps) {
  const storeRef = React.useRef<SiteHomeStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new SiteHomeStore(loaderData);
  }

  return (
    <SiteHomeContext.Provider value={storeRef.current}>
      <PageInner />
    </SiteHomeContext.Provider>
  );
}

function PageInner() {
  const store = useSiteHomeStore();
  return (<>
    <title>{store.homePageMeta.pageTitle}</title>
    <meta name="description" content={store.homePageMeta.homePageDescription} />
    <div className="h-full overflow-y-auto" style={{ scrollBehavior: 'smooth' }} data-scrollable="true">
      <HeroView />
      <ServicesGrid />
      <DoctorsList />
      <SiteFooter />
    </div>
  </>);
}