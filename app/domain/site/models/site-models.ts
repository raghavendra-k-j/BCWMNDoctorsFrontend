export interface Doctor {
  name: string;
  profile_url: string;
  image_url: string;
  qualification: string;
  category: string;
}

export interface ContactInfo {
  contactPhone: string;
  bookingPhone: string;
  bookingDisplayPhone: string;
  email: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
  };
}

export interface Service {
  title: string;
  description: string;
  iconName: string;
  iconColor: string;
}

export interface Testimonial {
  text: string;
  name: string;
  img: string;
  rating: number;
}

export interface HomePageMeta {
  pageTitle: string;
  homePageDescription: string;
}