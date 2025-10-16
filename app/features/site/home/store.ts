import type { ContactInfo, Doctor, HomePageMeta, Service, Testimonial } from "@/domain/site/models/site-models";
export { type ContactInfo, type Doctor, type HomePageMeta, type Service, type Testimonial };

export type SiteHomeData = {
    doctors: Doctor[];
    contactInfo: ContactInfo;
    services: Service[];
    testimonials: Testimonial[];
    homePageMeta: HomePageMeta;
};

export class SiteHomeStore {
    doctors: Doctor[] = [];
    contactInfo: ContactInfo;
    services: Service[] = [];
    testimonials: Testimonial[] = [];
    homePageMeta: HomePageMeta;

    constructor(initialData: SiteHomeData) {
        this.doctors = initialData.doctors;
        this.contactInfo = initialData.contactInfo;
        this.services = initialData.services;
        this.testimonials = initialData.testimonials;
        this.homePageMeta = initialData.homePageMeta;
    }
}