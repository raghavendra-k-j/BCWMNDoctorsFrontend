import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { Doctor, ContactInfo, Service, Testimonial, HomePageMeta } from "../models/site-models";

const DOCTORS: Doctor[] = [
  {
    "name": "Dr. Latha Venkataram",
    "profileUrl": "https://wmnhealthcareservices.com/dr-latha-venkataram/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png",
    "qualification": "MBBS, MRCOG(UK), MRCP(I), FRCOG(UK)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Shreelakshmi G",
    "profileUrl": "https://wmnhealthcareservices.com/dr-shreelakshmi-g/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png",
    "qualification": "MBBS, MS(OBGYN), MRCOG(UK)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Vinutha G",
    "profileUrl": "https://wmnhealthcareservices.com/dr-vinutha-g/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-48.png",
    "qualification": "MBBS, DNB(OBG), Fellowship in Infertility (IMA-AMS), RGUHS",
    "specialization": "Infertility Specialist"
  },
  {
    "name": "Dr. Srimathy Raman",
    "profileUrl": "https://wmnhealthcareservices.com/dr-srimathy-raman/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-49.png",
    "qualification": "MBBS, MD, FRCOG(UK), CCT(UK)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Saritha Mudium",
    "profileUrl": "https://wmnhealthcareservices.com/dr-saritha-mudium/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-52.png",
    "qualification": "MBBS, DGO, MRCOG(UK), CIMP",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Prakruthi K.P.",
    "profileUrl": "https://wmnhealthcareservices.com/dr-prakruthi-k-p/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-53.png",
    "qualification": "MBBS, DGO, DNB, Fellowship in Feto-Maternal Medicine",
    "specialization": "Feto-Maternal Medicine Specialist"
  },
  {
    "name": "Dr. Reena Lethicia",
    "profileUrl": "https://wmnhealthcareservices.com/dr-reena-lethicia/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-54.png",
    "qualification": "MBBS, DGO, Fellowship in Feto-Maternal Medicine",
    "specialization": "Feto-Maternal Medicine Specialist"
  },
  {
    "name": "Dr. Neelam Saraswat",
    "profileUrl": "https://wmnhealthcareservices.com/dr-neelam-saraswat/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-55.png",
    "qualification": "MBBS, DNB(OBG), MRCOG(UK)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Bhargavi Brahmakal",
    "profileUrl": "https://wmnhealthcareservices.com/dr-bhargavi-brahmakal/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-56.png",
    "qualification": "MBBS, MRCOG (UK), FCGSM, DPH",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Padmaja T.J.",
    "profileUrl": "https://wmnhealthcareservices.com/dr-padmaja-t-j/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-57.png",
    "qualification": "MBBS, DGO, DNB(OBG)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Ashwini J A",
    "profileUrl": "https://wmnhealthcareservices.com/dr-ashwitha-gundmi/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-58.png",
    "qualification": "MBBS, MS (OBG), MRCOG (UK) Fellowship in Fetal Medicine",
    "specialization": "Fetal Medicine Specialist"
  },
  {
    "name": "Dr. Ramya Priya",
    "profileUrl": "https://wmnhealthcareservices.com/dr-ramya-priya/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-59.png",
    "qualification": "MBBS, DNB, Fellowship in Feto-Maternal Medicine",
    "specialization": "Feto-Maternal Medicine Specialist"
  },
  {
    "name": "Dr. Vinita Udupa",
    "profileUrl": "https://wmnhealthcareservices.com/dr-vinita-udupa/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner.png",
    "qualification": "MBBS, MS (JIPMER), DNB, FNB (Maternal and Fetal medicine), MRCOG (UK)",
    "specialization": "Maternal & Fetal Medicine Specialist"
  },
  {
    "name": "Dr Ashwitha Gundmi",
    "profileUrl": "#",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-1.png",
    "qualification": "MBBS. MS OBG. MRCOG(UK)",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Sowmya Sadanandappa",
    "profileUrl": "https://wmnhealthcareservices.com/dr-sowmya-sadanandappa/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-2.png",
    "qualification": "MBBS,MS,MRCOG, UK,CCT, UK",
    "specialization": "Obstetrician & Gynecologist"
  },
  {
    "name": "Dr. Sai Keerthana Setty",
    "profileUrl": "https://wmnhealthcareservices.com/dr-sai-keerthana-setty/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png",
    "qualification": "BPT., MPT",
    "specialization": "Physiotherapist"
  },
  {
    "name": "Dr. Varsha V Kumar",
    "profileUrl": "https://wmnhealthcareservices.com/dr-varsha-v-kumar/",
    "imageUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-3.png",
    "qualification": "(MPT, OBG)",
    "specialization": "Obstetric Physiotherapist"
  }
];

const CONTACT_INFO: ContactInfo = {
  contactPhone: "+918069207100",
  bookingPhone: "+918069207100",
  bookingDisplayPhone: "80692 07100",
  email: "info@aryamba.com",
  address: {
    line1: "1st Cross Rd, Shankarapuram",
    line2: "Basavanagudi",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560004"
  }
};

const SERVICES: Service[] = [
  {
    title: "High-Risk Pregnancies",
    description: "Special care for diabetes, high BP, twins, and pregnancy complications. We watch you closely for a safe delivery.",
    iconName: "HeartPulse",
    iconColor: "text-red-500"
  },
  {
    title: "Fertility Clinic",
    description: "Problems conceiving? Get tests, treatment, and support to help you become a parent.",
    iconName: "Heart",
    iconColor: "text-pink-500"
  },
  {
    title: "Fetal Medicine Clinic",
    description: "Get scans and tests for your baby’s health. Early checks help us plan the best care.",
    iconName: "Baby",
    iconColor: "text-blue-500"
  },
  {
    title: "Obstetrics Clinic",
    description: "Regular checkups from pregnancy to delivery. You get scans, support, and expert care throughout.",
    iconName: "Stethoscope",
    iconColor: "text-indigo-500"
  },
  {
    title: "Gynaecology Clinic",
    description: "Period issues, PCOS, fibroids, infections, or routine checkups—get diagnosis and treatment for all women’s problems.",
    iconName: "Activity",
    iconColor: "text-purple-500"
  },
  {
    title: "Pre-Pregnancy Clinic",
    description: "Planning for a baby? We help you get ready, review medicines, and boost your chances of a healthy pregnancy.",
    iconName: "Calendar",
    iconColor: "text-green-500"
  },
  {
    title: "Diabetes Clinic",
    description: "Control sugar during pregnancy—get diet plans, insulin help, and checkups for you and your baby’s health.",
    iconName: "Droplets",
    iconColor: "text-orange-500"
  },
  {
    title: "Adolescent Clinic",
    description: "Health care for young women. Get private advice on periods, puberty, contraception, and general wellness.",
    iconName: "UserRound",
    iconColor: "text-teal-500"
  },
  {
    title: "Menopause Clinic",
    description: "Dealing with hot flashes, mood swings, or sleep issues? Get hormone therapy and lifestyle tips for menopause.",
    iconName: "Flame",
    iconColor: "text-rose-500"
  },
  {
    title: "Sexual Health Clinic",
    description: "Private help with intimacy pain, low desire, or sexual issues. Get expert care in a safe, friendly space.",
    iconName: "Heart",
    iconColor: "text-violet-500"
  },
  {
    title: "Obstetric Physiotherapy",
    description: "Back pain, pelvic pain, or weakness after delivery? Get exercises and therapy to recover and feel strong.",
    iconName: "Dumbbell",
    iconColor: "text-cyan-500"
  },
  {
    title: "Cosmetic Gynaecology Clinic",
    description: "Non-surgical treatments for intimate wellness. Feel confident and comfortable with safe procedures.",
    iconName: "Sparkles",
    iconColor: "text-emerald-500"
  },
];


const TESTIMONIALS: Testimonial[] = [
  
];

const HOME_PAGE_META: HomePageMeta = {
  pageTitle: "Aryamba Clinic – Expert Women’s Healthcare & Online Video Consultations",
  homePageDescription: "Aryamba offers compassionate women’s health services—pregnancy, fertility, adolescent, menopause, and more—all handled by board-certified OB-GYNs and specialists. Get secure video consultations, personal medical advice, and continuous support from trusted doctors at every stage of life, right from your home in India."
};

export function getDoctors(): ResEither<AppError, Doctor[]> {
  return ResEither.data(DOCTORS);
}

export function getContactInfo(): ResEither<AppError, ContactInfo> {
  return ResEither.data(CONTACT_INFO);
}

export function getServices(): ResEither<AppError, Service[]> {
  return ResEither.data(SERVICES);
}

export function getTestimonials(): ResEither<AppError, Testimonial[]> {
  return ResEither.data(TESTIMONIALS);
}

export function getHomePageMeta(): ResEither<AppError, HomePageMeta> {
  return ResEither.data(HOME_PAGE_META);
}