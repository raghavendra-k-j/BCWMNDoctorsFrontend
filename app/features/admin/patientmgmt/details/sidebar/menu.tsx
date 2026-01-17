import {
    adminPatientDetailsActionsRoute,
    adminPatientDetailsAncVisitsRoute,
    adminPatientDetailsCurrentPregnancyRoute,
    adminPatientDetailsGynecOverviewRoute,
    adminPatientDetailsGynecologyRecordsRoute,
    adminPatientDetailsInvestigationsRoute,
    adminPatientDetailsMedicalHistoryRoute,
    adminPatientDetailsObstetricHistoryRoute,
    adminPatientDetailsOverviewRoute,
    adminPatientDetailsProfileRoute
} from "@/features/shared/routes/admin-routes";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import {
    Baby,
    ChevronDown,
    ChevronRight,
    ClipboardList,
    LayoutDashboard,
    MousePointerClick,
    User,
    type LucideIcon
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { usePatientDetailsStore } from "../context";
import { patientDetailsTabRoute } from "../utils";


// #region Types

type SingleMenuItem = {
    type: "item";
    label: string;
    icon: LucideIcon;
    route: string;
    iconColor: string;
};

type SubmenuItem = {
    label: string;
    route: string;
};

type MenuGroup = {
    type: "group";
    label: string;
    icon: LucideIcon;
    iconColor: string;
    defaultOpen: boolean;
    children: SubmenuItem[];
};

type MenuEntry = SingleMenuItem | MenuGroup;

// #endregion


// #region Menu Configuration

const getMenuConfig = (t: TFunction, hasActivePregnancy: boolean): MenuEntry[] => [
    {
        type: "item",
        label: t("patientDetailsMenu.profile"),
        icon: User,
        route: adminPatientDetailsProfileRoute,
        iconColor: "var(--ps-menu-icon-profile)"
    },
    {
        type: "item",
        label: t("patientDetailsMenu.overview"),
        icon: LayoutDashboard,
        route: adminPatientDetailsOverviewRoute,
        iconColor: "var(--ps-menu-icon-visits)"
    },
    {
        type: "item",
        label: t("patientDetailsMenu.actions"),
        icon: MousePointerClick,
        route: adminPatientDetailsActionsRoute,
        iconColor: "var(--ps-menu-icon-medical)"
    },
    {
        type: "item",
        label: hasActivePregnancy 
            ? t("patientDetailsMenu.currentPregnancy") 
            : t("patientDetailsMenu.addPregnancy"),
        icon: Baby,
        route: adminPatientDetailsCurrentPregnancyRoute,
        iconColor: "var(--ps-menu-icon-pregnancy)"
    },
    {
        type: "group",
        label: t("patientDetailsMenu.gynaecologicalVisits"),
        icon: ClipboardList,
        iconColor: "var(--ps-menu-icon-gynac)",
        defaultOpen: true,
        children: [
            { label: t("patientDetailsMenu.gynaecOverview"), route: adminPatientDetailsGynecOverviewRoute },
            { label: t("patientDetailsMenu.gynaecHistory"), route: adminPatientDetailsGynecologyRecordsRoute }
        ]
    },
    {
        type: "group",
        label: t("patientDetailsMenu.ancPncVisits"),
        icon: Baby,
        iconColor: "var(--ps-menu-icon-pregnancy)",
        defaultOpen: true,
        children: [
            { label: t("patientDetailsMenu.currentPregnancy"), route: adminPatientDetailsCurrentPregnancyRoute },
            { label: t("patientDetailsMenu.previousObstetricHistory"), route: adminPatientDetailsObstetricHistoryRoute },
            { label: t("patientDetailsMenu.medicalHistory"), route: adminPatientDetailsMedicalHistoryRoute },
            { label: t("patientDetailsMenu.ancVisits"), route: adminPatientDetailsAncVisitsRoute },
            { label: t("patientDetailsMenu.investigations"), route: adminPatientDetailsInvestigationsRoute }
        ]
    }
];

// #endregion


// #region PatientMenu

export function PatientMenu() {
    const store = usePatientDetailsStore();
    const menuConfig = getMenuConfig(store.t, store.hasActivePregnancy);
    
    return (
        <div className="p-0 bg-surface flex flex-col">
            <div 
                className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2 px-2.5 mt-2"
            >
                {store.t("patientDetailsMenu.sectionTitle")}
            </div>
            <nav className="flex flex-col gap-1">
                {menuConfig.map((entry, index) => {
                    if (entry.type === "item") {
                        return (
                            <MenuItem 
                                key={index}
                                label={entry.label}
                                icon={entry.icon}
                                route={patientDetailsTabRoute(entry.route, store.patientId)}
                                iconColor={entry.iconColor}
                            />
                        );
                    } else {
                        return (
                            <MenuGroupComponent
                                key={index}
                                label={entry.label}
                                icon={entry.icon}
                                iconColor={entry.iconColor}
                                defaultOpen={entry.defaultOpen}
                                children={entry.children}
                                patientId={store.patientId}
                            />
                        );
                    }
                })}
            </nav>
        </div>
    );
}

// #endregion


// #region MenuItem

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
                "flex items-center gap-2 h-8 px-2.5 text-[13px] font-medium text-gray-600 transition-all border border-transparent",
                !isActive && "hover:bg-gray-100 hover:text-gray-900",
                isActive && "bg-primary-600 text-white hover:bg-primary-700"
            )}
        >
            <div 
                className="flex items-center justify-center w-5 h-5 transition-all"
                style={{
                    color: isActive ? '#ffffff' : iconColor
                }}
            >
                <Icon className="w-[15px] h-[15px]" />
            </div>
            <span className="flex-1">
                {label}
            </span>
            {isActive && (
                <ChevronRight 
                    className="w-3 h-3 opacity-50"
                />
            )}
        </Link>
    );
}

// #endregion


// #region MenuGroupComponent

interface MenuGroupComponentProps {
    label: string;
    icon: LucideIcon;
    iconColor: string;
    defaultOpen: boolean;
    children: SubmenuItem[];
    patientId: string;
}

function MenuGroupComponent({ 
    label, 
    icon: Icon, 
    iconColor,
    defaultOpen,
    children,
    patientId
}: MenuGroupComponentProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="flex flex-col">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 h-8 px-2.5 text-[13px] font-medium text-gray-600 bg-transparent border-none cursor-pointer w-full text-left transition-all hover:bg-gray-100 hover:text-gray-900"
            >
                <div 
                    className="flex items-center justify-center w-5 h-5"
                    style={{ color: iconColor }}
                >
                    <Icon className="w-[15px] h-[15px]" />
                </div>
                <span className="flex-1">
                    {label}
                </span>
                <ChevronDown 
                    className={cn(
                        "w-3 h-3 text-gray-400 transition-transform",
                        isOpen && "rotate-180"
                    )}
                />
            </button>
            {isOpen && (
                <div className="flex flex-col gap-0.5 pl-[38px] pb-1">
                    {children.map((child, index) => (
                        <SubmenuItemComponent
                            key={index}
                            label={child.label}
                            route={patientDetailsTabRoute(child.route, patientId)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// #endregion


// #region SubmenuItemComponent

interface SubmenuItemComponentProps {
    label: string;
    route: string;
}

function SubmenuItemComponent({ label, route }: SubmenuItemComponentProps) {
    const location = useLocation();
    const isActive = location.pathname.startsWith(route);

    return (
        <Link
            to={route}
            className={cn(
                "flex items-center justify-between py-1.5 pr-2.5 pl-0 text-xs font-medium text-gray-500 hover:text-gray-700 transition-all border-l-2 border-transparent",
                isActive && "text-primary-600 font-semibold border-l-primary-600"
            )}
        >
            <span>{label}</span>
            {isActive && (
                <ChevronRight className="w-3 h-3 opacity-60" />
            )}
        </Link>
    );
}

// #endregion
