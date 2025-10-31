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
  bookingPhone: "+918069207101",
  bookingDisplayPhone: "80692 07101",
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
  {
    text: "Dr Sri Lakshmi and Dr Prakruthi madam are well trained professional will guide the patients superb.. Mother and baby are doing good. Thank you so much WMN doctors. Even staff and attending nurses are very helpful.",
    name: "Kiran Patel",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wmnhealthcareservices.com/wp-content/plugins/elementor/assets/images/placeholder.png.bv.webp?bv_host=wmnhealthcareservices.com",
    rating: 5,
  },
  {
    text: "I would like to express my heartfelt gratitude to the entire WMN team for their excellent care and support. A special thanks to Dr. Saritha ma'am for her dedicated attention and reassuring presence throughout. Her professionalism, warmth, and clear communication made a world of difference. Everything was well-organized and smooth, making us feel truly cared for. We are deeply thankful for such a positive experience.",
    name: "Srikantha N",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wordpress.themeholy.com//mediax/wp-content/uploads/2023/12/testi_1_1.jpg.bv.webp?bv_host=wordpress.themeholy.com",
    rating: 5,
  },
  {
    text: "To dear WMN doctors, It felt so fortunate for choosing WMN.I started my consultation with Dr Bhargavi. She was really practical and thoughtful. Through this process I was so confident that they would take and make decisions that would be in favor of me. It was a long labour for me,but the patience and support that every doctors in the team had was great. After, a long wait they still pushed for a normal delivery, which in today's time is really rare. Thanks to Dr Bhargavi, Dr Ramya,Dr Geethanjali ,Dr Latha Venkatraman and the other doctors who took their time and efforts to support the process. Thanks to the WMN team.",
    name: "Tejashwini B",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wordpress.themeholy.com//mediax/wp-content/uploads/2023/12/testi_1_2.jpg.bv.webp?bv_host=wordpress.themeholy.com",
    rating: 5,
  },
  {
    text: "I strongly recommend this team of doctors—especially Dr. Sarita ma'am, who truly stands out as a legend in her field, handling all complications smoothly and efficiently. A special mention goes to the nursing staff, particularly the supportive nurses Indramma (aged 60+) and Bhakyama. They are truly compassionate individuals who took excellent care of both my baby and his mother, ensuring we were kept well-informed at all times. The duty doctors on the floor were equally commendable, Overall, an outstanding medical team that inspires confidence and trust. Thanks for all your support",
    name: "Rajath Chandrasekar",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wordpress.themeholy.com//mediax/wp-content/uploads/2023/12/testi_1_1.jpg.bv.webp?bv_host=wordpress.themeholy.com",
    rating: 5,
  },
  {
    text: "Best in the area of Women, Mom and Newborn care...! If someone is looking for the best of what the modern medicine / health care practice can offer along with a healthy blend of traditional health care methods / wisdom, then WMN Doctors are recommended. Our experience with WMN team has been awesome through out the period of pregnancy and the care / approach the doctors have taken is highly commendable...! Would like to thank WMN Doctors especially Dr Latha Venkatraman, Dr Ramya and Dr Bhargavi for all the care and support during critical times..!",
    name: "Raveendra Eturu",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wordpress.themeholy.com//mediax/wp-content/uploads/2023/12/testi_1_2.jpg.bv.webp?bv_host=wordpress.themeholy.com",
    rating: 5,
  },
  {
    text: "The WMN Doctors r just amazing. Dr. Bhargavi had been very patient and stayed there until the delivery of my wife. And carefully examined everything. And even after the operation she has been very helpful. Completely Satisfied:)",
    name: "Sachin Bafna",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wmnhealthcareservices.com/wp-content/plugins/elementor/assets/images/placeholder.png.bv.webp?bv_host=wmnhealthcareservices.com",
    rating: 5,
  },
  {
    text: "Group of doctors here are very friendly and supportive. The best part of the delivery was being positive throughout the journey. I really recommend WMN doctors because of their hospitality and care. I would really thank Ramya Priya doctor for the positive support throughout my lovely pregnancy journey",
    name: "Spoorthi R",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wmnhealthcareservices.com/wp-content/plugins/elementor/assets/images/placeholder.png.bv.webp?bv_host=wmnhealthcareservices.com",
    rating: 5,
  },
  {
    text: "Hospital has maintained very good doctors and very hygiene... And especially Indramma and Bhagyamma the baby nursing staff are too friendly and informative and very helpful. As a first time Parenting we were very tensed but they both were very helpful and we never felt that difficulties in handling the baby.. Thank you, WMN DOCTORS, STAFF AND FACULTY.",
    name: "Sachin S Raykar",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wmnhealthcareservices.com/wp-content/plugins/elementor/assets/images/placeholder.png.bv.webp?bv_host=wmnhealthcareservices.com",
    rating: 5,
  },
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