import React from "react";
import { Menu, X, Phone } from "lucide-react";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { useSiteHomeStore } from "../context";

const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Our Doctors", href: "#team" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Patient Login", href: "/patient-login" },
];

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const { contactInfo } = useSiteHomeStore();
  return (
    <header className="sticky top-4 z-40 mx-4">
      <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <a href="#"><BrandLogo /></a>
            <nav className="hidden md:flex items-center gap-8 text-[15px] ml-12">
              {NAV_LINKS.map(({ label, href }) => (
                <a key={label} href={href} className="text-slate-700 hover:text-sky-600 transition font-medium">
                  {label}
                </a>
              ))}
              <a
                href={`tel:${contactInfo.bookingPhone}`}
                className="ml-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 px-5 py-2.5 text-white font-semibold shadow-lg hover:shadow-xl hover:from-sky-700 hover:via-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 text-sm border border-white/20"
              >
                <Phone size={16} />
                Book Appointment - {contactInfo.bookingPhone.slice(1)}
              </a>
            </nav>
            <div className="md:hidden">
              <button
                aria-label="Toggle navigation"
                className="rounded-lg p-2 ring-1 ring-sky-300 hover:bg-sky-50 text-slate-700"
                onClick={() => setOpen(v => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
          <div className="md:hidden mt-3 flex justify-center">
            <a
              href={`tel:${contactInfo.bookingPhone}`}
              className="inline-flex items-center gap-2 text-slate-700 hover:text-sky-600 transition font-medium text-sm"
            >
              <Phone size={16} className="text-sky-600" />
              <span>{contactInfo.bookingPhone.slice(1)}</span>
            </a>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-sky-200/50 bg-white/30 backdrop-blur-lg rounded-b-2xl">
            <div className="px-6 py-3 grid gap-2">
              {NAV_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="py-2 px-3 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors text-slate-700 font-medium"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}