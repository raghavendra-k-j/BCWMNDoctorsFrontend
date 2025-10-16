import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { adminLoginRoute } from "@/features/shared/routes/admin-auth-routes";
import { patientLoginRoute } from "@/features/shared/routes/patient-auth-routes";
import { Menu, Phone, X } from "lucide-react";
import React from "react";
import { Link } from "react-router";
import { useSiteHomeStore } from "../context";
import { SECTION_ID_DOCTORS, SECTION_ID_SERVICES } from "../const";

type NavLinkItem = {
  label: string;
  href: string;
  type: "href" | "route";
};

const NAV_LINKS: NavLinkItem[] = [
  { label: "Services", href: `#${SECTION_ID_SERVICES}`, type: "href" },
  { label: "Our Doctors", href: `#${SECTION_ID_DOCTORS}`, type: "href" },
  { label: "Patient Login", href: patientLoginRoute, type: "route" },
  { label: "Admin Login", href: adminLoginRoute, type: "route" },
];

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const { contactInfo } = useSiteHomeStore();

  return (
    <header className="fixed top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-white/20 shadow-lg">
      {/* Mobile phone number header */}
      <div className="md:hidden bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 px-4 py-3">
        <div className="flex justify-center">
          <a
            href={`tel:${contactInfo.bookingPhone}`}
            className="inline-flex items-center gap-2 text-white hover:text-white/90 transition font-semibold text-sm"
          >
            <Phone size={16} className="text-white" />
            <span>Call to book an appointment - {contactInfo.bookingDisplayPhone}</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <Link to="/"><BrandLogo /></Link>
            <nav className="hidden md:flex items-center gap-8 text-[15px] ml-12">
              {NAV_LINKS.map(({ label, href }) => (
                <Link key={label} to={href} className="text-slate-700 hover:text-sky-600 transition font-medium">
                  {label}
                </Link>
              ))}
              <a
                href={`tel:${contactInfo.bookingPhone}`}
                className="ml-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 px-5 py-2.5 text-white font-semibold shadow-lg hover:shadow-xl hover:from-sky-700 hover:via-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 text-sm border border-white/20"
              >
                <Phone size={16} />
                Book Appointment - {contactInfo.bookingDisplayPhone}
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
        </div>

        {open && (
          <div className="md:hidden border-t border-sky-200/50 bg-white/30 backdrop-blur-lg rounded-b-2xl">
            <div className="px-6 py-3 grid gap-2">
              {NAV_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  to={href}
                  className="py-2 px-3 rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors text-slate-700 font-medium"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}