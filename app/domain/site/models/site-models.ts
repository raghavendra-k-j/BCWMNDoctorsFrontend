import { z } from 'zod';

export const DoctorSchema = z.object({
  name: z.string(),
  profileUrl: z.string(),
  imageUrl: z.string(),
  qualification: z.string(),
  specialization: z.string().nullable(),
});

export type Doctor = z.infer<typeof DoctorSchema>;

export const ContactInfoSchema = z.object({
  contactPhone: z.string(),
  bookingPhone: z.string(),
  bookingDisplayPhone: z.string(),
  email: z.string(),
  address: z.object({
    line1: z.string(),
    line2: z.string(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
  }),
});

export type ContactInfo = z.infer<typeof ContactInfoSchema>;

export const ServiceSchema = z.object({
  title: z.string(),
  description: z.string(),
  iconName: z.string(),
  iconColor: z.string(),
});

export type Service = z.infer<typeof ServiceSchema>;

export const TestimonialSchema = z.object({
  text: z.string(),
  name: z.string(),
  img: z.string(),
  rating: z.number(),
});

export type Testimonial = z.infer<typeof TestimonialSchema>;

export const HomePageMetaSchema = z.object({
  pageTitle: z.string(),
  homePageDescription: z.string(),
});

export type HomePageMeta = z.infer<typeof HomePageMetaSchema>;