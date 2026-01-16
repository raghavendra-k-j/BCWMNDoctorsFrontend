/**
 * Patient Menu Component
 * Navigation menu with improved padding and all menu items
 */

import { cn } from "@/ui/utils/cn";
import {
    adminPatientDetailsProfileRoute,
    adminPatientDetailsCurrentPregnancyRoute,
    adminPatientDetailsObstetricHistoryRoute,
    adminPatientDetailsMedicalHistoryRoute,
    adminPatientDetailsConsultationFormRoute,
    adminPatientDetailsGynecologyRecordsRoute
} from "@/features/shared/routes/admin-routes";
import { User, Baby, Stethoscope, FileHeart, CalendarDays, ClipboardList, ChevronRight, type LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router";
import { usePatientDetailsStore } from "../context";
import { patientDetailsTabRoute } from "../utils";


// ============================================
// MENU ITEM CONFIGURATION
// ============================================

type MenuItemConfig = {
    label: string;
    icon: LucideIcon;
    route: string;
    iconColor: string;
};

const menuItems: MenuItemConfig[] = [
    {
        label: "Profile Details",
        icon: User,
        route: adminPatientDetailsProfileRoute,
        iconColor: "var(--ps-menu-icon-profile)"
    },
    {
        label: "Current Pregnancy",
        icon: Baby,
        route: adminPatientDetailsCurrentPregnancyRoute,
        iconColor: "var(--ps-menu-icon-pregnancy)"
    },
    {
        label: "Obstetric History",
        icon: FileHeart,
        route: adminPatientDetailsObstetricHistoryRoute,
        iconColor: "var(--ps-menu-icon-obstetric)"
    },
    // {
    //     label: "Medical History",
    //     icon: Stethoscope,
    //     route: adminPatientDetailsMedicalHistoryRoute,
    //     iconColor: "var(--ps-menu-icon-medical)"
    // },
    {
        label: "Visits",
        icon: CalendarDays,
        route: adminPatientDetailsConsultationFormRoute,
        iconColor: "var(--ps-menu-icon-visits)"
    },
    {
        label: "Gynecology Records",
        icon: ClipboardList,
        route: adminPatientDetailsGynecologyRecordsRoute,
        iconColor: "var(--ps-menu-icon-gynac)"
    }
];


// ============================================
// PATIENT MENU
// ============================================

export function PatientMenu() {
    const store = usePatientDetailsStore();

    return (
        <div className="ps-menu">
            <div
                className="ps-section-title"
                style={{
                    paddingLeft: 'var(--ps-menu-item-padding-x)',
                    paddingRight: 'var(--ps-menu-item-padding-x)',
                    marginTop: '8px'
                }}
            >
                Menu
            </div>
            <nav className="ps-menu__nav">
                {menuItems.map((item, index) => (
                    <MenuItem
                        key={index}
                        label={item.label}
                        icon={item.icon}
                        route={patientDetailsTabRoute(item.route, store.patientId)}
                        iconColor={item.iconColor}
                    />
                ))}
            </nav>
        </div>
    );
}


// ============================================
// MENU ITEM
// ============================================

interface MenuItemProps {
    label: string;
    icon: LucideIcon;
    route: string;
    iconColor: string;
}

function MenuItem({
    label,
    icon: Icon,
    route,
    iconColor
}: MenuItemProps) {
    const location = useLocation();
    const isActive = location.pathname.startsWith(route);

    return (
        <Link
            to={route}
            className={cn(
                "ps-menu-item",
                isActive && "ps-menu-item--active"
            )}
        >
            <div
                className="ps-menu-item__icon"
                style={{
                    color: isActive ? 'var(--ps-menu-active-text)' : iconColor
                }}
            >
                <Icon />
            </div>
            <span className="ps-menu-item__label">
                {label}
            </span>
            {isActive && (
                <ChevronRight
                    className="ps-menu-item__chevron"
                />
            )}
        </Link>
    );
}
