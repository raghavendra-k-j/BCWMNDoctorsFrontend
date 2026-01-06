// features/patient/layout/menu.tsx
import { NavLink } from "react-router";
import { Calendar, Home, User, Stethoscope, FlaskConical, FileText, HelpCircle, CalendarPlus } from "lucide-react";
import clsx from "clsx";
//D:\Users\Sentiacare\Projects\appointments_table_modifications\clinicmgmt_react_frontend\app\features\admin-shell\layout\styles.module.css
import styles from "./styles.module.css";
import { Nav } from "react-day-picker";
//import styles from "./styles.module.css";

export function PatientMenuList() {
  return (
    <div className={clsx("flex flex-col", styles.menuList)}>
      {/* <NavLinkItem to="/patient/home" label="Home" icon={Home} /> */}
      <NavLinkItem to="/patient/profile" label="My Profile" icon={User} />
      <NavLinkItem to="/patient/new-appointment" label="New Appointment" icon={CalendarPlus} />
      <NavLinkItem to="/patient/appointments" label="My Appointments" icon={Calendar} />
      {/* <NavLinkItem to="/patient/visits" label="Visits" icon={Stethoscope} /> */}
      <NavLinkItem to="/patient/lab-records" label="Medical Records" icon={FlaskConical} />
  <NavLinkItem to="/patient/consultation-form" label=" Visit History" icon={FileText} />
      <NavLinkItem to="/patient/faqs" label="FAQs" icon={HelpCircle} />
    </div>
  );
}

function NavLinkItem({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          styles.navItem,
          { [styles.active]: isActive },
          "flex items-center gap-2 px-3 py-2 rounded-md"
        )
      }
    >
      <Icon className="shrink-0" size={18} />
      <span className={styles.navItemLabel}>{label}</span>
    </NavLink>
  );
}
