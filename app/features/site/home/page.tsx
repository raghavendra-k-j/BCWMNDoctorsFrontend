import React from "react";
import { SiteHomeContext } from "./context";
import { SiteHomeStore } from "./store";
import { BrandLogo } from "@/ui/kit/branding/brand-logo";

export default function SiteHomePage() {
  const storeRef = React.useRef<SiteHomeStore | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  if (!storeRef.current) {
    storeRef.current = new SiteHomeStore();
  }

  return (
    <SiteHomeContext.Provider value={storeRef.current}>
      <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50 text-slate-900">
        {/* Top bar */}
        <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 text-white text-sm">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row items-center justify-between py-2 gap-2">
              <div className="flex flex-wrap items-center gap-4 opacity-95">
                <a href="tel:+918069207100" className="hover:opacity-100 inline-flex items-center gap-2">
                  <span aria-hidden>📞</span> +91 80692 07100
                </a>
                <a href="mailto:wmnappointment@gmail.com" className="hover:opacity-100 inline-flex items-center gap-2">
                  <span aria-hidden>✉️</span> wmnappointment@gmail.com
                </a>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden>📍</span> 1st Cross Rd, Basavanagudi, Bengaluru 560004
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline">Follow:</span>
                <div className="flex items-center gap-2">
                  <a aria-label="Instagram" href="#" className="hover:opacity-90">🟣</a>
                  <a aria-label="Facebook" href="#" className="hover:opacity-90">🔵</a>
                  <a aria-label="YouTube" href="#" className="hover:opacity-90">🔺</a>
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

        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <BrandLogo />
              </div>
              <nav className="hidden md:flex items-center gap-6 text-[15px]">
                {[
                  ["Home", "#"],
                  ["About Us", "#about"],
                  ["Services", "#services"],
                  ["Academia", "#academia"],
                  ["Antenatal & Parenting", "#antenatal"],
                  ["News & Events", "#blog"],
                  ["Contact Us", "#contact"],
                ].map(([label, href]) => (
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
                  onClick={() => setMobileNavOpen(v => !v)}
                >
                  ☰
                </button>
              </div>
            </div>
          </div>
          {/* Mobile nav */}
          {mobileNavOpen && (
            <div className="md:hidden border-t border-slate-200 bg-white">
              <div className="container mx-auto px-4 py-3 grid gap-2">
                {[
                  ["Home", "#"],
                  ["About Us", "#about"],
                  ["Services", "#services"],
                  ["Academia", "#academia"],
                  ["Antenatal & Parenting", "#antenatal"],
                  ["News & Events", "#blog"],
                  ["Contact Us", "#contact"],
                ].map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    className="py-2 rounded hover:bg-indigo-50 px-2 text-slate-800"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    {label}
                  </a>
                ))}
                <a
                  href="#book"
                  className="mt-2 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-white font-medium shadow-sm hover:bg-indigo-700 transition"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Book an Appointment
                </a>
              </div>
            </div>
          )}
        </header>

        {/* Hero */}
        <section
          className="relative isolate overflow-hidden"
          aria-label="WMN Doctors"
        >
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{
              backgroundImage:
                'url(https://images.unsplash.com/photo-1584931432561-4266efcf43c6?q=80&w=2000&auto=format&fit=crop)',
            }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-indigo-900/80 via-violet-900/70 to-fuchsia-900/70" />
          <div className="container mx-auto px-4">
            <div className="py-24 md:py-32 text-center text-white">
              <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-sm ring-1 ring-white/20 mb-4">
                24/7 Women’s Healthcare • Bengaluru
              </span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                WMN Doctors – South India’s First Group Practice of Obstetricians
              </h1>
              <p className="mt-6 text-lg md:text-xl max-w-3xl mx-auto opacity-95">
                Highly qualified, like-minded specialists united to make quality care accessible to every woman,
                24/7, 365 days a year.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <a
                  href="#book"
                  className="rounded-xl bg-white text-indigo-700 px-8 py-3 font-semibold shadow hover:shadow-md transition"
                >
                  Book an Appointment
                </a>
                <a
                  href="#contact"
                  className="rounded-xl bg-transparent px-8 py-3 font-semibold ring-2 ring-white/80 hover:bg-white/10 transition"
                >
                  Get Free Consultation
                </a>
              </div>
              {/* trust strip */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto">
                {[
                  ["2L+", "Satisfied Patients"],
                  ["15+", "Professional Doctors"],
                  ["16k+", "Babies Delivered"],
                  ["4+", "Branches"],
                ].map(([num, label]) => (
                  <div key={label} className="rounded-lg bg-white/10 ring-1 ring-white/20 px-4 py-3">
                    <div className="text-2xl font-extrabold">{num}</div>
                    <div className="text-sm opacity-90">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1600&auto=format&fit=crop"
                  alt="Doctors collaborating"
                  className="rounded-2xl shadow-lg ring-1 ring-slate-200"
                />
                <img
                  src="https://images.unsplash.com/photo-1551190822-a9333d879b1f?q=80&w=1200&auto=format&fit=crop"
                  alt="Patient consultation"
                  className="absolute -bottom-6 -right-6 w-40 sm:w-56 rounded-xl shadow-lg ring-1 ring-slate-200 hidden sm:block"
                />
              </div>
              <div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Medical Professionals who practice as a team
                </h2>
                <p className="mt-4 text-slate-600 leading-relaxed">
                  Your health deserves more than one opinion. With group practice, you benefit from collective expertise,
                  24/7 availability, and seamless continuity of care—especially during emergencies.
                </p>
                <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm">
                  {[
                    "24/7 doctor availability",
                    "Collective expertise across specialties",
                    "Smooth handovers",
                    "Trustworthy continuity",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1">✅</span>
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

        {/* Services */}
        <section id="services" className="py-16 md:py-20 bg-gradient-to-b from-white to-indigo-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold">Our Services</h2>
              <p className="mt-2 text-slate-600">OUR SPECIALITIES</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                ["High-Risk Pregnancies", "https://images.unsplash.com/photo-1581594693700-89e55f6c9f4a?q=80&w=1600&auto=format&fit=crop"],
                ["Fertility Clinic", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop"],
                ["Fetal Medicine Clinic", "https://images.unsplash.com/photo-1622630998477-20d5f94b2074?q=80&w=1600&auto=format&fit=crop"],
                ["Obstetrics Clinic", "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1600&auto=format&fit=crop"],
                ["Gynaecological Clinic", "https://images.unsplash.com/photo-1600959907703-125ba1374a12?q=80&w=1600&auto=format&fit=crop"],
                ["Pre-pregnancy Clinic", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop"],
                ["Diabetes Clinic", "https://images.unsplash.com/photo-1582719478250-1c9a3dc10b3f?q=80&w=1600&auto=format&fit=crop"],
                ["Adolescent Clinic", "https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=1600&auto=format&fit=crop"],
                ["Menopause Clinic", "https://images.unsplash.com/photo-1582719478250-21d9bd99ed83?q=80&w=1600&auto=format&fit=crop"],
                ["Sexual Medicine Clinic", "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?q=80&w=1600&auto=format&fit=crop"],
                ["Obstetric Physiotherapy", "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=1600&auto=format&fit=crop"],
                ["Cosmetic Gynaecology Clinic", "https://images.unsplash.com/photo-1584982751601-97bccd9f0b6b?q=80&w=1600&auto=format&fit=crop"],
              ].map(([title, img]) => (
                <article
                  key={title as string}
                  className="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm hover:shadow-md transition"
                >
                  <div className="h-48 overflow-hidden">
                    <img
                      src={img as string}
                      alt={title as string}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <a href="#"
                      className="mt-3 inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-900 font-medium"
                    >
                      Read More <span aria-hidden>→</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="text-center mt-12">
              <p className="text-lg text-slate-700">Every mother deserves the right care.</p>
              <a
                href="#book"
                className="mt-4 inline-flex rounded-xl bg-indigo-600 px-8 py-3 text-white font-semibold shadow hover:bg-indigo-700 transition"
              >
                BOOK AN APPOINTMENT
              </a>
              <p className="mt-2 text-slate-600">Get Free Consultation</p>
            </div>
          </div>
        </section>

        {/* Expert doctors */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold">Expert Doctors</h2>
              <p className="mt-2 text-slate-600">Best Women Healthcare Doctors in Bangalore</p>
            </div>
            <div className="relative h-64 md:h-96 overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <img
                src="https://images.unsplash.com/photo-1580281657527-47dfb7b1d830?q=80&w=2000&auto=format&fit=crop"
                alt="Our expert team"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <a
                  href="#team"
                  className="rounded-lg bg-white/90 px-5 py-2.5 text-slate-900 font-medium hover:bg-white transition"
                >
                  KNOW MORE
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-indigo-50 to-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold">What Our Patients Say</h2>
              <p className="mt-2 text-slate-600">Real stories. Real care.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  text:
                    "Heartfelt gratitude to the entire WMN team. Dr. Saritha’s reassuring presence and clear communication made a world of difference. Everything was smooth and we felt truly cared for.",
                  name: "Swathi",
                  img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
                },
                {
                  text:
                    "Felt fortunate choosing WMN. The patience and support during my long labour were incredible. They still pushed for a normal delivery—rare these days!",
                  name: "Priya",
                  img: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=400&auto=format&fit=crop",
                },
              ].map((t) => (
                <figure key={t.name} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
                  <div className="text-2xl text-indigo-600" aria-hidden>“</div>
                  <blockquote className="text-slate-700">{t.text}</blockquote>
                  <div className="mt-4 flex items-center gap-3">
                    <img
                      src={t.img}
                      alt={`${t.name} avatar`}
                      className="h-12 w-12 rounded-full object-cover ring-1 ring-slate-200"
                      loading="lazy"
                    />
                    <figcaption className="font-semibold">{t.name}</figcaption>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Locations */}
        <section className="py-16 md:py-20" id="locations">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold">Our Locations</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                ["Aryamba (Rangadore Old D-Block)", "https://images.unsplash.com/photo-1576765607924-b05c9e098b8f?q=80&w=1600&auto=format&fit=crop"],
                ["Sagar Chandramma Hospital", "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=1600&auto=format&fit=crop"],
                ["Jayadeva memorial Rashtrotthana Hospital", "https://images.unsplash.com/photo-1581943698387-1f1e4d76b6fd?q=80&w=1600&auto=format&fit=crop"],
                ["Shanti Hospital and Research Centre", "https://images.unsplash.com/photo-1584433144859-1fc3ab64a957?q=80&w=1600&auto=format&fit=crop"],
              ].map(([name, img]) => (
                <div key={name as string} className="overflow-hidden rounded-2xl ring-1 ring-slate-200 bg-white shadow-sm hover:shadow-md transition">
                  <div className="h-40 overflow-hidden">
                    <img src={img as string} alt={name as string} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold">{name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Blog */}
        <section id="blog" className="py-16 md:py-20 bg-gradient-to-b from-white to-fuchsia-50/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold">Our Blog</h2>
              <p className="mt-2 text-slate-600">Latest news & insights</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                ["Strategies Against Corporate Intrusion in Healthcare", "By User • 07 Dec 2023", "https://images.unsplash.com/photo-1584982753751-b53f00193d5e?q=80&w=1600&auto=format&fit=crop"],
                ["Healthcare Tips: Navigating Business & Patient Care", "By User • 07 Dec 2023", "https://images.unsplash.com/photo-1578496479763-0ac49d0fb72b?q=80&w=1600&auto=format&fit=crop"],
                ["Preserving Care Strategy Amidst Food Changes", "By User • 07 Dec 2023", "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop"],
              ].map(([title, meta, img]) => (
                <article key={title as string} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm hover:shadow-md transition">
                  <img src={img as string} alt={title as string} className="h-44 w-full object-cover" loading="lazy" />
                  <div className="p-5">
                    <p className="text-xs text-slate-500">{meta}</p>
                    <h3 className="mt-2 font-semibold">{title}</h3>
                    <a href="#" className="mt-3 inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-900 font-medium">
                      Read More <span aria-hidden>→</span>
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

        {/* Appointment / Footer */}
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

              <div>
                <h3 className="text-xl font-bold mb-4">Book An Appointment</h3>
                <form className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input aria-label="Your Name" type="text" placeholder="Your Name" className="w-full p-2 rounded bg-white text-slate-900" />
                    <input aria-label="Email" type="email" placeholder="Email Address" className="w-full p-2 rounded bg-white text-slate-900" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input aria-label="Phone number" type="tel" placeholder="Phone number" className="w-full p-2 rounded bg-white text-slate-900" />
                    <input aria-label="Preferred date" type="text" placeholder="dd-mm-yyyy" className="w-full p-2 rounded bg-white text-slate-900" />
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
                  <textarea aria-label="Appointment note" placeholder="Type Appointment Note..." className="w-full p-2 rounded bg-white text-slate-900 min-h-[100px]"></textarea>
                  <button type="submit" className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-white font-semibold shadow hover:bg-indigo-700 transition">
                    BOOK AN APPOINTMENT
                  </button>
                </form>
              </div>

              <div id="contact">
                <h3 className="text-xl font-bold mb-4">Contact Info</h3>
                <ul className="space-y-2 text-slate-300">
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
              <p>Copyright © 2025 wmndoctors • All Rights Reserved</p>
            </div>
          </div>
        </footer>
      </div>
    </SiteHomeContext.Provider>
  );
}
