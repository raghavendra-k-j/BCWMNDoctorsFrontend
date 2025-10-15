import { makeObservable, observable } from "mobx";

interface Doctor {
  name: string;
  profile_url: string;
  image_url: string;
  qualification: string;
  category: string;
}

interface ContactInfo {
  contactPhone: string;
  bookingPhone: string;
  email: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
  };
}

interface Service {
  title: string;
  description: string;
  iconName: string;
  iconColor: string;
}

interface Testimonial {
  text: string;
  name: string;
  img: string;
  rating: number;
}

const DOCTORS: Doctor[] = [
  {
    "name": "Dr. Latha Venkataram",
    "profile_url": "https://wmnhealthcareservices.com/dr-latha-venkataram/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png",
    "qualification": "MBBS, MRCOG(UK), MRCP(I), FRCOG(UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Shreelakshmi G",
    "profile_url": "https://wmnhealthcareservices.com/dr-shreelakshmi-g/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png",
    "qualification": "MBBS, MS(OBGYN), MRCOG(UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Vinutha G",
    "profile_url": "https://wmnhealthcareservices.com/dr-vinutha-g/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-48.png",
    "qualification": "MBBS, DNB(OBG), Fellowship in Infertility (IMA-AMS), RGUHS",
    "category": "Doctor"
  },
  {
    "name": "Dr. Srimathy Raman",
    "profile_url": "https://wmnhealthcareservices.com/dr-srimathy-raman/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-49.png",
    "qualification": "MBBS, MD, FRCOG(UK), CCT(UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Saritha Mudium",
    "profile_url": "https://wmnhealthcareservices.com/dr-saritha-mudium/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-52.png",
    "qualification": "MBBS, DGO, MRCOG(UK), CIMP",
    "category": "Doctor"
  },
  {
    "name": "Dr. Prakruthi K.P.",
    "profile_url": "https://wmnhealthcareservices.com/dr-prakruthi-k-p/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-53.png",
    "qualification": "MBBS, DGO, DNB, Fellowship in Feto-Maternal Medicine",
    "category": "Doctor"
  },
  {
    "name": "Dr. Reena Lethicia",
    "profile_url": "https://wmnhealthcareservices.com/dr-reena-lethicia/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-54.png",
    "qualification": "MBBS, DGO, Fellowship in Feto-Maternal Medicine",
    "category": "Doctor"
  },
  {
    "name": "Dr. Neelam Saraswat",
    "profile_url": "https://wmnhealthcareservices.com/dr-neelam-saraswat/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-55.png",
    "qualification": "MBBS, DNB(OBG), MRCOG(UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Bhargavi Brahmakal",
    "profile_url": "https://wmnhealthcareservices.com/dr-bhargavi-brahmakal/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-56.png",
    "qualification": "MBBS, MRCOG (UK), FCGSM, DPH",
    "category": "Doctor"
  },
  {
    "name": "Dr. Padmaja T.J.",
    "profile_url": "https://wmnhealthcareservices.com/dr-padmaja-t-j/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-57.png",
    "qualification": "MBBS, DGO, DNB(OBG)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Ashwini J A",
    "profile_url": "https://wmnhealthcareservices.com/dr-ashwitha-gundmi/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-58.png",
    "qualification": "MBBS, MS (OBG), MRCOG (UK) Fellowship in Fetal Medicine",
    "category": "Doctor"
  },
  {
    "name": "Dr. Ramya Priya",
    "profile_url": "https://wmnhealthcareservices.com/dr-ramya-priya/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-59.png",
    "qualification": "MBBS, DNB, Fellowship in Feto-Maternal Medicine",
    "category": "Doctor"
  },
  {
    "name": "Dr. Vinita Udupa",
    "profile_url": "https://wmnhealthcareservices.com/dr-vinita-udupa/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner.png",
    "qualification": "MBBS, MS (JIPMER), DNB, FNB (Maternal and Fetal medicine), MRCOG (UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr Ashwitha Gundmi",
    "profile_url": "#",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-1.png",
    "qualification": "MBBS. MS OBG. MRCOG(UK)",
    "category": "Doctor"
  },
  {
    "name": "Dr. Sowmya Sadanandappa",
    "profile_url": "https://wmnhealthcareservices.com/dr-sowmya-sadanandappa/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-2.png",
    "qualification": "MBBS,MS,MRCOG, UK,CCT, UK",
    "category": "Doctor"
  },
  {
    "name": "Dr. Sai Keerthana Setty",
    "profile_url": "https://wmnhealthcareservices.com/dr-sai-keerthana-setty/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png",
    "qualification": "BPT., MPT",
    "category": "Physiotherapist"
  },
  {
    "name": "Dr. Varsha V Kumar",
    "profile_url": "https://wmnhealthcareservices.com/dr-varsha-v-kumar/",
    "image_url": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-3.png",
    "qualification": "(MPT, OBG)",
    "category": "Physiotherapist"
  }
];

const CONTACT_INFO: ContactInfo = {
  contactPhone: "+918069207100",
  bookingPhone: "+918069207101",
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
  { title: "High-Risk Pregnancies", description: "Advanced monitoring and specialized care for complex pregnancies requiring extra medical attention and expertise", iconName: "Heart", iconColor: "text-red-500" },
  { title: "Fertility Clinic", description: "Comprehensive fertility assessments, treatments, and support for couples planning to start their family", iconName: "Flower", iconColor: "text-pink-500" },
  { title: "Fetal Medicine Clinic", description: "State-of-the-art fetal health monitoring, diagnostics, and interventions for optimal pregnancy outcomes", iconName: "Baby", iconColor: "text-blue-500" },
  { title: "Obstetrics Clinic", description: "Complete prenatal care, delivery planning, and postpartum support for a healthy pregnancy journey", iconName: "Baby", iconColor: "text-indigo-500" },
  { title: "Gynaecological Clinic", description: "Comprehensive women's health services including preventive care, screenings, and treatment of gynaecological conditions", iconName: "Heart", iconColor: "text-purple-500" },
  { title: "Pre-pregnancy Clinic", description: "Preconception counseling, health optimization, and preparation for a healthy pregnancy and baby", iconName: "Calendar", iconColor: "text-green-500" },
  { title: "Diabetes Clinic", description: "Specialized management of gestational diabetes and pre-existing diabetes during pregnancy", iconName: "Droplets", iconColor: "text-orange-500" },
  { title: "Adolescent Clinic", description: "Confidential healthcare services for teenagers and young women, addressing puberty, sexual health, and wellness", iconName: "User", iconColor: "text-teal-500" },
  { title: "Menopause Clinic", description: "Hormone therapy, symptom management, and long-term health planning for women transitioning through menopause", iconName: "Flower", iconColor: "text-rose-500" },
  { title: "Sexual Medicine Clinic", description: "Expert consultations for sexual health concerns, intimacy issues, and sexual wellness education", iconName: "Heart", iconColor: "text-violet-500" },
  { title: "Obstetric Physiotherapy", description: "Specialized exercise programs, pelvic floor therapy, and rehabilitation for pregnancy and postpartum recovery", iconName: "Activity", iconColor: "text-cyan-500" },
  { title: "Cosmetic Gynaecology Clinic", description: "Non-surgical aesthetic treatments and procedures to enhance women's confidence and intimate wellness", iconName: "Sparkles", iconColor: "text-emerald-500" },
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
  {
    text: "The WMN Doctors r just amazing. Dr. Bhargavi had been very patient and stayed there until the delivery of my wife. And carefully examined everything. And even after the operation she has been very helpful. Completely Satisfied:)",
    name: "Sachin Bafna",
    img: "https://wmnhealthcareservices.com/wp-content/uploads/al_opt_content/IMAGE/wmnhealthcareservices.com/wp-content/plugins/elementor/assets/images/placeholder.png.bv.webp?bv_host=wmnhealthcareservices.com",
    rating: 5,
  },
];

export class SiteHomeStore {
    doctors: Doctor[] = DOCTORS;
    contactInfo: ContactInfo = CONTACT_INFO;
    services: Service[] = SERVICES;
    testimonials: Testimonial[] = TESTIMONIALS;

    constructor() {
        makeObservable(this, {
            doctors: observable,
            contactInfo: observable,
            services: observable,
            testimonials: observable
        });
    }
}