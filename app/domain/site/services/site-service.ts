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
    description: "Expert care for diabetes, hypertension, multiple pregnancies, and complications. We monitor you closely for the safest delivery possible",
    iconName: "HeartPulse",
    iconColor: "text-red-500"
  },
  {
    title: "Fertility Clinic",
    description: "Struggling to conceive? Get personalized fertility evaluations, treatment plans, and compassionate support on your journey to parenthood",
    iconName: "Heart",
    iconColor: "text-pink-500"
  },
  {
    title: "Fetal Medicine Clinic",
    description: "Advanced scans and tests to check your baby's health. Early detection of concerns helps us plan the best care for you and your baby",
    iconName: "Baby",
    iconColor: "text-blue-500"
  },
  {
    title: "Obstetrics Clinic",
    description: "From your first checkup to delivery and beyond. Regular monitoring, ultrasounds, and support throughout your entire pregnancy",
    iconName: "Stethoscope",
    iconColor: "text-indigo-500"
  },
  {
    title: "Gynaecological Clinic",
    description: "Period problems, PCOS, fibroids, infections, or routine checkups—get expert diagnosis and treatment for all women's health issues",
    iconName: "Activity",
    iconColor: "text-purple-500"
  },
  {
    title: "Pre-pregnancy Clinic",
    description: "Planning a baby? We'll help you prepare your body, review medications, check for health issues, and optimize your chances of a healthy pregnancy",
    iconName: "Calendar",
    iconColor: "text-green-500"
  },
  {
    title: "Diabetes Clinic",
    description: "Managing sugar levels during pregnancy? Get diet plans, insulin guidance, and regular monitoring to keep you and your baby healthy",
    iconName: "Droplets",
    iconColor: "text-orange-500"
  },
  {
    title: "Adolescent Clinic",
    description: "Safe space for young women's health. Confidential advice on periods, puberty changes, contraception, and wellness—judgment-free care",
    iconName: "UserRound",
    iconColor: "text-teal-500"
  },
  {
    title: "Menopause Clinic",
    description: "Hot flashes, mood swings, sleep problems? Get hormone therapy options, lifestyle guidance, and support through this life transition",
    iconName: "Flame",
    iconColor: "text-rose-500"
  },
  {
    title: "Sexual Medicine Clinic",
    description: "Confidential consultations for pain during intimacy, low libido, or sexual health concerns. Expert help in a comfortable, private setting",
    iconName: "Heart",
    iconColor: "text-violet-500"
  },
  {
    title: "Obstetric Physiotherapy",
    description: "Pelvic pain, back pain, or leaking after delivery? Specialized exercises and therapy to help you recover and feel stronger postpartum",
    iconName: "Dumbbell",
    iconColor: "text-cyan-500"
  },
  {
    title: "Cosmetic Gynaecology Clinic",
    description: "Non-surgical treatments for intimate wellness concerns. Regain comfort and confidence with safe, effective aesthetic procedures",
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
  pageTitle: "Aryamba Clinic - Consult India's Best Doctors from Home",
  homePageDescription: "Consult experienced doctors from top Indian medical colleges through secure video calls from your home. Get personalized treatment, prescriptions, and follow-up care with the convenience of telemedicine."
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