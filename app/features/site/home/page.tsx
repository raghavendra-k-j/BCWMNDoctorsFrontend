// SiteHomePage.tsx
import React from "react";
import clsx from "clsx";
import {
  Phone, Mail, MapPin, Instagram, Facebook, Youtube,
  Menu, X, ArrowRight, CheckCircle, ChevronRight
} from "lucide-react";
import { SiteHomeContext } from "./context";
import { SiteHomeStore } from "./store";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";

/* ============================
   Tiny UI Primitives (local)
============================ */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "light";
  as?: "button" | "a";
  href?: string;
  className?: string;
};
function Button({
  variant = "primary", as = "button", href, className, children, ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-lg px-5 py-2.5 font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600",
    outline: "border-2 border-white/80 text-white hover:bg-white/10 focus:ring-white",
    ghost: "bg-white text-indigo-700 hover:bg-slate-50 ring-1 ring-slate-200",
    light: "bg-white/90 text-slate-900 hover:bg-white",
  } as const;
  const Comp: any = as === "a" ? "a" : "button";
  return (
    <Comp href={href} className={clsx(base, variants[variant], className)} {...rest}>
      {children}
    </Comp>
  );
}

function SectionHeading({ title, subtitle, center = true }: { title: string; subtitle?: string; center?: boolean; }) {
  return (
    <div className={center ? "text-center mb-10" : "mb-6"}>
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg bg-white/10 ring-1 ring-white/20 px-4 py-3 text-white">
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm opacity-90">{label}</div>
    </div>
  );
}

/* ============================
   Layout: Header Top Bar
============================ */
function HeaderTopBar() {
  return (
    <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 text-white text-sm">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between py-2 gap-2">
          <div className="flex flex-wrap items-center gap-5 opacity-95">
            <a href="tel:+918069207100" className="hover:opacity-100 inline-flex items-center gap-2">
              <Phone size={16} /> +91 80692 07100
            </a>
            <a href="mailto:appointments@aryamba.com" className="hover:opacity-100 inline-flex items-center gap-2">
              <Mail size={16} /> appointments@aryamba.com
            </a>
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} /> 1st Cross Rd, Basavanagudi, Bengaluru 560004
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">Follow:</span>
            <div className="flex items-center gap-2">
              <a aria-label="Instagram" href="#" className="hover:opacity-90"><Instagram size={18} /></a>
              <a aria-label="Facebook" href="#" className="hover:opacity-90"><Facebook size={18} /></a>
              <a aria-label="YouTube" href="#" className="hover:opacity-90"><Youtube size={18} /></a>
            </div>
            <a
              href="#book"
              className="ml-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-sm ring-1 ring-white/20 hover:bg-white/20 transition"
            >
              Book an Appointment
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================
   Layout: Navbar
============================ */
const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "About Us", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact Us", href: "#contact" },
];

function Navbar() {
  const [open, setOpen] = React.useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-6 text-[15px]">
            {NAV_LINKS.map(({ label, href }) => (
              <a key={label} href={href} className="text-slate-700 hover:text-indigo-700 transition">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href="#book"
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-white font-medium shadow-sm hover:bg-indigo-700 transition"
            >
              Book an Appointment
            </a>
            <button
              aria-label="Toggle navigation"
              className="md:hidden rounded-lg p-2 ring-1 ring-slate-300 hover:bg-slate-50"
              onClick={() => setOpen(v => !v)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="container mx-auto px-4 py-3 grid gap-2">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="py-2 rounded hover:bg-indigo-50 px-2 text-slate-800"
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            ))}
            <a
              href="#book"
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-white font-medium shadow-sm hover:bg-indigo-700 transition"
              onClick={() => setOpen(false)}
            >
              Book an Appointment
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

/* ============================
   Home: Hero
============================ */
function HeroView() {
  const [heroImageError, setHeroImageError] = React.useState(false);

  return (
    <section className="relative isolate overflow-hidden" aria-label="Aryamba">
      <div
        className={`absolute inset-0 -z-10 bg-cover bg-center ${heroImageError ? 'bg-neutral-200' : ''}`}
        style={{
          backgroundImage: heroImageError ? 'none' : 'url(https://images.unsplash.com/photo-1584931432561-4266efcf43c6?q=80&w=2000&auto=format&fit=crop)',
        }}
      />
      <img
        src="https://images.unsplash.com/photo-1584931432561-4266efcf43c6?q=80&w=2000&auto=format&fit=crop"
        alt=""
        className="absolute inset-0 -z-10 w-full h-full object-cover opacity-0"
        onError={() => setHeroImageError(true)}
        onLoad={() => setHeroImageError(false)}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-indigo-900/80 via-violet-900/70 to-fuchsia-900/70" />
      <div className="container mx-auto px-4">
        <div className="py-24 md:py-32 text-center text-white">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-sm ring-1 ring-white/20 mb-4">
            24/7 Women’s Healthcare • Bengaluru
          </span>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            Aryamba – South India’s First Group Practice of Obstetricians
          </h1>
          <p className="mt-6 text-lg md:text-xl max-w-3xl mx-auto opacity-95">
            Highly qualified, like-minded specialists united to make quality care accessible to every woman, 24/7, 365 days a year.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Button as="a" href="#book" className="!bg-white !text-indigo-700 !hover:bg-slate-100">
              Book an Appointment <ArrowRight className="ml-2" size={18} />
            </Button>
            <Button as="a" href="#contact" variant="outline">
              Get Free Consultation
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto">
            <StatCard value="2L+" label="Satisfied Patients" />
            <StatCard value="15+" label="Professional Doctors" />
            <StatCard value="16k+" label="Babies Delivered" />
            <StatCard value="4+" label="Branches" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: About
============================ */
function AboutBlock() {
  const [aboutImageError, setAboutImageError] = React.useState(false);
  const [aboutImage2Error, setAboutImage2Error] = React.useState(false);

  return (
    <section id="about" className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1600&auto=format&fit=crop"
              alt="Doctors collaborating"
              className={`rounded-2xl shadow-lg ring-1 ring-slate-200 ${aboutImageError ? 'bg-neutral-100' : ''}`}
              onError={() => setAboutImageError(true)}
              onLoad={() => setAboutImageError(false)}
            />
            <img
              src="https://images.unsplash.com/photo-1551190822-a9333d879b1f?q=80&w=1200&auto=format&fit=crop"
              alt="Patient consultation"
              className={`absolute -bottom-6 -right-6 w-40 sm:w-56 rounded-xl shadow-lg ring-1 ring-slate-200 hidden sm:block ${aboutImage2Error ? 'bg-primary-100' : ''}`}
              onError={() => setAboutImage2Error(true)}
              onLoad={() => setAboutImage2Error(false)}
            />
          </div>
          <div>
            <SectionHeading center={false} title="Medical professionals who practice as a team" />
            <p className="mt-2 text-slate-600 leading-relaxed">
              Your health deserves more than one opinion. With group practice, you benefit from collective expertise, 24/7 availability,
              and seamless continuity of care—especially during emergencies.
            </p>
            <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm">
              {[
                "24/7 doctor availability",
                "Collective expertise across specialties",
                "Smooth handovers",
                "Trustworthy continuity",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle size={18} className="text-indigo-600 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <a
              href="#about-more"
              className="mt-8 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-white font-medium shadow hover:bg-indigo-700 transition"
            >
              More About Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Services
============================ */
const SERVICES: { title: string; img: string }[] = [
  { title: "High-Risk Pregnancies", img: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?q=80&w=1600&auto=format&fit=crop" },
  { title: "Fertility Clinic", img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop" },
  { title: "Fetal Medicine Clinic", img: "https://images.unsplash.com/photo-1551190822-a9333d879b1f?q=80&w=1600&auto=format&fit=crop" },
  { title: "Obstetrics Clinic", img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1600&auto=format&fit=crop" },
  { title: "Gynaecological Clinic", img: "https://images.unsplash.com/photo-1600959907703-125ba1374a12?q=80&w=1600&auto=format&fit=crop" },
  { title: "Pre-pregnancy Clinic", img: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop" },
  { title: "Diabetes Clinic", img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1600&auto=format&fit=crop" },
  { title: "Adolescent Clinic", img: "https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=1600&auto=format&fit=crop" },
  { title: "Menopause Clinic", img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1600&auto=format&fit=crop" },
  { title: "Sexual Medicine Clinic", img: "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?q=80&w=1600&auto=format&fit=crop" },
  { title: "Obstetric Physiotherapy", img: "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=1600&auto=format&fit=crop" },
  { title: "Cosmetic Gynaecology Clinic", img: "https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?q=80&w=1600&auto=format&fit=crop" },
];

function ServicesGrid() {
  const [imageErrors, setImageErrors] = React.useState<Record<string, boolean>>({});

  const handleImageError = (title: string) => {
    setImageErrors(prev => ({ ...prev, [title]: true }));
  };

  const handleImageLoad = (title: string) => {
    setImageErrors(prev => ({ ...prev, [title]: false }));
  };

  return (
    <section id="services" className="py-16 md:py-20 bg-gradient-to-b from-white to-indigo-50">
      <div className="container mx-auto px-4">
        <SectionHeading title="Our Services" subtitle="OUR SPECIALITIES" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map(({ title, img }) => (
            <article key={title} className="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm hover:shadow-md transition">
              <div className="h-48 overflow-hidden">
                <img
                  src={img}
                  alt={title}
                  className={`h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ${imageErrors[title] ? 'bg-neutral-100' : ''}`}
                  loading="lazy"
                  onError={() => handleImageError(title)}
                  onLoad={() => handleImageLoad(title)}
                />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold">{title}</h3>
                <a href="#" className="mt-3 inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-900 font-medium">
                  Read More <ChevronRight size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="text-center mt-12">
          <p className="text-lg text-slate-700">Every mother deserves the right care.</p>
          <a href="#book" className="mt-4 inline-flex rounded-xl bg-indigo-600 px-8 py-3 text-white font-semibold shadow hover:bg-indigo-700 transition">
            BOOK AN APPOINTMENT
          </a>
          <p className="mt-2 text-slate-600">Get Free Consultation</p>
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Doctors Banner
============================ */
function DoctorsBanner() {
  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Expert Doctors</h2>
          <p className="mt-2 text-slate-600">Best Women Healthcare Doctors in Bangalore</p>
        </div>
        <div className="max-w-4xl mx-auto">
          <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-2xl ring-1 ring-slate-200 shadow-lg">
            <iframe
              src="https://www.youtube.com/embed/VONh_riuyU4"
              title="Expert Doctors - Best Women Healthcare Doctors in Bangalore"
              className="absolute top-0 left-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Testimonials
============================ */
function Testimonials() {
  const [avatarErrors, setAvatarErrors] = React.useState<Record<string, boolean>>({});

  const handleAvatarError = (name: string) => {
    setAvatarErrors(prev => ({ ...prev, [name]: true }));
  };

  const handleAvatarLoad = (name: string) => {
    setAvatarErrors(prev => ({ ...prev, [name]: false }));
  };

  const items = [
    {
      text:
        "Heartfelt gratitude to the entire Aryamba team. Dr. Saritha’s reassuring presence and clear communication made a world of difference. Everything was smooth and we felt truly cared for.",
      name: "Swathi",
      img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
    },
    {
      text:
        "Felt fortunate choosing Aryamba. The patience and support during my long labour were incredible. They still pushed for a normal delivery—rare these days!",
      name: "Priya",
      img: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=400&auto=format&fit=crop",
    },
  ];
  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-indigo-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">What Our Patients Say</h2>
          <p className="mt-2 text-slate-600">Real stories. Real care.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {items.map((t) => (
            <figure key={t.name} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
              <div className="text-2xl text-indigo-600" aria-hidden>“</div>
              <blockquote className="text-slate-700">{t.text}</blockquote>
              <div className="mt-4 flex items-center gap-3">
                <img
                  src={t.img}
                  alt={`${t.name} avatar`}
                  className={`h-12 w-12 rounded-full object-cover ring-1 ring-slate-200 ${avatarErrors[t.name] ? 'bg-neutral-200' : ''}`}
                  loading="lazy"
                  onError={() => handleAvatarError(t.name)}
                  onLoad={() => handleAvatarLoad(t.name)}
                />
                <figcaption className="font-semibold">{t.name}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Locations
============================ */
const LOCATIONS: { name: string; img: string }[] = [
  { name: "Aryamba (Rangadore Old D-Block)", img: "https://images.unsplash.com/photo-1551190822-a9333d879b1f?q=80&w=1600&auto=format&fit=crop" },
  { name: "Sagar Chandramma Hospital", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=1600&auto=format&fit=crop" },
  { name: "Jayadeva memorial Rashtrotthana Hospital", img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1600&auto=format&fit=crop" },
  { name: "Shanti Hospital and Research Centre", img: "https://images.unsplash.com/photo-1584433144859-1fc3ab64a957?q=80&w=1600&auto=format&fit=crop" },
];

function LocationsGrid() {
  const [locationErrors, setLocationErrors] = React.useState<Record<string, boolean>>({});

  const handleLocationError = (name: string) => {
    setLocationErrors(prev => ({ ...prev, [name]: true }));
  };

  const handleLocationLoad = (name: string) => {
    setLocationErrors(prev => ({ ...prev, [name]: false }));
  };

  return (
    <section className="py-16 md:py-20" id="locations">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Our Locations</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LOCATIONS.map(({ name, img }) => (
            <div key={name} className="overflow-hidden rounded-2xl ring-1 ring-slate-200 bg-white shadow-sm hover:shadow-md transition">
              <div className="h-40 overflow-hidden">
                <img src={img} alt={name} className={`h-full w-full object-cover ${locationErrors[name] ? 'bg-primary-100' : ''}`} loading="lazy" onError={() => handleLocationError(name)} onLoad={() => handleLocationLoad(name)} />
              </div>
              <div className="p-4">
                <h3 className="font-semibold">{name}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Blog
============================ */
const BLOGS: { title: string; meta: string; img: string }[] = [
  { title: "Strategies Against Corporate Intrusion in Healthcare", meta: "By User • 07 Dec 2023", img: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?q=80&w=1600&auto=format&fit=crop" },
  { title: "Healthcare Tips: Navigating Business & Patient Care", meta: "By User • 07 Dec 2023", img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1600&auto=format&fit=crop" },
  { title: "Preserving Care Strategy Amidst Food Changes", meta: "By User • 07 Dec 2023", img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop" },
];

function BlogGrid() {
  const [blogErrors, setBlogErrors] = React.useState<Record<string, boolean>>({});

  const handleBlogError = (title: string) => {
    setBlogErrors(prev => ({ ...prev, [title]: true }));
  };

  const handleBlogLoad = (title: string) => {
    setBlogErrors(prev => ({ ...prev, [title]: false }));
  };

  return (
    <section id="blog" className="py-16 md:py-20 bg-gradient-to-b from-white to-fuchsia-50/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Our Blog</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {BLOGS.map(({ title, meta, img }) => (
            <article key={title} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm hover:shadow-md transition">
              <img src={img} alt={title} className={`h-44 w-full object-cover ${blogErrors[title] ? 'bg-neutral-100' : ''}`} loading="lazy" onError={() => handleBlogError(title)} onLoad={() => handleBlogLoad(title)} />
              <div className="p-5">
                <p className="text-xs text-slate-500">{meta}</p>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <a href="#" className="mt-3 inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-900 font-medium">
                  Read More <ChevronRight size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="text-center">
          <a href="#" className="inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-white font-medium shadow hover:bg-indigo-700 transition">
            View All Posts
          </a>
        </div>
      </div>
    </section>
  );
}

/* ============================
   Home: Appointment Form + Footer
============================ */
function AppointmentForm() {
  return (
    <div>
      <h3 className="text-xl font-bold mb-4">Book An Appointment</h3>
      <form className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <input aria-label="Your Name" className="w-full p-2 rounded bg-white text-slate-900" placeholder="Your Name" />
          <input aria-label="Email" type="email" className="w-full p-2 rounded bg-white text-slate-900" placeholder="Email Address" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input aria-label="Phone number" className="w-full p-2 rounded bg-white text-slate-900" placeholder="Phone number" />
          <input aria-label="Preferred date" className="w-full p-2 rounded bg-white text-slate-900" placeholder="dd-mm-yyyy" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <select aria-label="Speciality" className="w-full p-2 rounded bg-white text-slate-900">
            <option>Choose Specialities</option>
            <option>Obstetrics</option>
            <option>Gynaecology</option>
            <option>Fetal Medicine</option>
            <option>Fertility</option>
          </select>
          <select aria-label="Location" className="w-full p-2 rounded bg-white text-slate-900">
            <option>Location</option>
            <option>Basavanagudi</option>
            <option>Jayanagar</option>
            <option>Rajarajeshwari Nagar</option>
          </select>
        </div>
        <textarea aria-label="Appointment note" className="w-full p-2 rounded bg-white text-slate-900 min-h-[100px]" placeholder="Type Appointment Note..." />
        <button type="submit" className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-white font-semibold shadow hover:bg-indigo-700 transition">
          BOOK AN APPOINTMENT
        </button>
      </form>
    </div>
  );
}

function Footer() {
  return (
    <footer id="book" className="bg-slate-950 text-slate-100">
      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-4 gap-10">
          <div>
            <h3 className="text-xl font-bold mb-4">Locations</h3>
            <ul className="space-y-2 text-slate-300">
              <li>Rangadore Memorial Hospital</li>
              <li>Sagar Chandramma Hospital</li>
              <li>Jayadeva memorial Rashtrotthana Hospital</li>
              <li>Shanti Hospital and Research Centre</li>
            </ul>
          </div>
          <AppointmentForm />
          <div id="contact">
            <h3 className="text-xl font-bold mb-4">Contact Info</h3>
            <ul className="space-y-3 text-slate-300">
              <li>
                <div className="font-medium text-slate-200">Basavanagudi</div>
                1st Cross Rd, Shankarapuram, Bengaluru 560004 • <a href="tel:+918069207100" className="underline">80 69207100</a>
              </li>
              <li>
                <div className="font-medium text-slate-200">Jayanagar</div>
                307, 40th Cross Rd, 8th Block, Bengaluru 560070 • <a href="tel:+918069207100" className="underline">80 69207100</a>
              </li>
              <li>
                <div className="font-medium text-slate-200">RR Nagar</div>
                WG57+JFF, 5th Stage, Bengaluru 560098 • <a href="tel:+919243052186" className="underline">92430 52186</a>
              </li>
              <li>
                <div className="font-medium text-slate-200">VV Puram</div>
                #1, Vanivilas Rd, Basavanagudi 560004 • <a href="tel:+918069207100" className="underline">80 69207100</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-slate-300">
              <li><a href="#about" className="hover:text-white">About Us</a></li>
              <li><a href="#services" className="hover:text-white">Our Services</a></li>
              <li><a href="#book" className="hover:text-white">Appointments</a></li>
              <li><a href="#blog" className="hover:text-white">News and Events</a></li>
              <li><a href="#team" className="hover:text-white">Management Team</a></li>
              <li><a href="#contact" className="hover:text-white">Contact Us</a></li>
            </ul>
            <h4 className="text-lg font-semibold mt-6 mb-3">Popular Services</h4>
            <ul className="space-y-1 text-sm text-slate-300">
              <li>High-Risk Pregnancies Clinic</li>
              <li>Fertility Clinic</li>
              <li>Fetal Medicine Clinic</li>
              <li>Obstetrics Clinic</li>
              <li>Gynaecological Clinic</li>
              <li>Pre-Pregnancy Clinic</li>
              <li>Diabetes Clinic</li>
              <li>Adolescent Clinic</li>
              <li>Menopause Clinic</li>
              <li>Cosmetic Gynaecology Clinic</li>
              <li>Sexual Medicine Clinic</li>
              <li>Obstetric Physiotherapy</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-10 pt-6 text-center text-slate-400">
          <p>Copyright © 2025 aryamba • All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
}

/* ============================
   PAGE (uses all components)
============================ */
export default function SiteHomePage() {
  const storeRef = React.useRef<SiteHomeStore | null>(null);
  if (!storeRef.current) storeRef.current = new SiteHomeStore();

  return (
    <SiteHomeContext.Provider value={storeRef.current}>
      <div className="h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50 text-slate-900 overflow-y-auto">
        <HeaderTopBar />
        <Navbar />
        <HeroView />
        {/* optional: stats strip if you want a second highlight block */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <SectionHeading title="Medical Professionals" subtitle="Facilities and Equipment • Emergency Care • Medical Consulting" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              {[
                ["2L+", "Satisfied Patients"],
                ["15+", "Professional Doctors"],
                ["16k+", "Babies delivered"],
                ["4+", "Our Branches"],
              ].map(([val, label]) => (
                <div key={label} className="bg-indigo-50 p-6 rounded-lg">
                  <div className="text-4xl font-bold text-indigo-700 mb-2">{val}</div>
                  <div className="text-gray-700">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <AboutBlock />
        <ServicesGrid />
        <DoctorsBanner />
        <Testimonials />
        <LocationsGrid />
        <BlogGrid />
        <Footer />
      </div>
    </SiteHomeContext.Provider>
  );
}
