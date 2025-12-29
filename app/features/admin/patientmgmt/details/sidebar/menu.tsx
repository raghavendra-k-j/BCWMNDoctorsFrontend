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
    adminPatientDetailsConsultationFormRoute 
} from "@/features/shared/routes/admin-routes";
import { User, Baby, Stethoscope, FileHeart, CalendarDays, ChevronRight, type LucideIcon } from "lucide-react";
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
        iconColor: "#6366f1" // Indigo
    },
    {
        label: "Current Pregnancy",
        icon: Baby,
        route: adminPatientDetailsCurrentPregnancyRoute,
        iconColor: "#f43f5e" // Rose
    },
    {
        label: "Obstetric History",
        icon: FileHeart,
        route: adminPatientDetailsObstetricHistoryRoute,
        iconColor: "#ec4899" // Pink
    },
    {
        label: "Medical History",
        icon: Stethoscope,
        route: adminPatientDetailsMedicalHistoryRoute,
        iconColor: "#14b8a6" // Teal
    },
    {
        label: "Visits",
        icon: CalendarDays,
        route: adminPatientDetailsConsultationFormRoute,
        iconColor: "#3b82f6" // Blue
    }
];


// ============================================
// PATIENT MENU
// ============================================

export function PatientMenu() {
    const store = usePatientDetailsStore();
    
    return (
        <div className="ps-menu">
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
                    color: isActive ? '#ffffff' : iconColor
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
