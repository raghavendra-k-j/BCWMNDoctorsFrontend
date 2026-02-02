import {
    adminPatientDetailsActionsRoute,
    adminPatientDetailsAncVisitsRoute,
    adminPatientDetailsConsultationFormRoute,
    adminPatientDetailsCurrentPregnancyRoute,
    adminPatientDetailsGynecologyRecordsRoute,
    adminPatientDetailsInvestigationsRoute,
    adminPatientDetailsMedicalHistoryRoute,
    adminPatientDetailsObstetricHistoryRoute,
    adminPatientDetailsOverviewRoute,
    adminPatientDetailsProfileRoute,
    adminPatientLabRecordsRoute
} from "@/features/shared/routes/admin-routes";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import {
    Baby,
    CalendarDays,
    ChevronDown,
    ClipboardList,
    LayoutDashboard,
    MousePointerClick,
    User,
    type LucideIcon
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { canCreatePregnancy, canViewGynaeVisit, canViewPregnancy } from "@/features/shared/permissions/patient-permissions";
import { usePatientDetailsStore } from "../context";
import { patientDetailsTabRoute } from "../utils";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import { useSessionStore } from "@/features/session/context";


// #region Types

type MenuColorVariant = "profile" | "visits" | "medical" | "pregnancy" | "gynac";

type SingleMenuItem = {
    type: "item";
    label: string;
    icon: LucideIcon;
    route: string;
    colorVariant: MenuColorVariant;
};

type SubmenuItem = {
    label: string;
    route: string;
};

type MenuGroup = {
    type: "group";
    label: string;
    icon: LucideIcon;
    colorVariant: MenuColorVariant;
    defaultOpen: boolean;
    children: SubmenuItem[];
};

type MenuEntry = SingleMenuItem | MenuGroup;

// #endregion


// #region Menu Configuration

const getMenuConfig = (t: TFunction, hasActivePregnancy: boolean, sessionRole: StaffSessionRole): MenuEntry[] => {
    const baseMenuItems: MenuEntry[] = [
        {
            type: "item",
            label: t("patientDetailsMenu.profile"),
            icon: User,
            route: adminPatientDetailsProfileRoute,
            colorVariant: "profile"
        },
        {
            type: "item",
            label: t("patientDetailsMenu.overview"),
            icon: LayoutDashboard,
            route: adminPatientDetailsOverviewRoute,
            colorVariant: "visits"
        },
        {
            type: "item",
            label: t("patientDetailsMenu.actions"),
            icon: MousePointerClick,
            route: adminPatientDetailsActionsRoute,
            colorVariant: "medical"
        }
    ];

    if (!hasActivePregnancy && canCreatePregnancy(sessionRole)) {
        baseMenuItems.push({
            type: "item",
            label: t("patientDetailsMenu.addPregnancy"),
            icon: Baby,
            route: adminPatientDetailsCurrentPregnancyRoute,
            colorVariant: "pregnancy"
        });
    }

    if (canViewGynaeVisit(sessionRole)) {
        baseMenuItems.push({
            type: "item",
            label: t("patientDetailsMenu.gynaecologicalVisits"),
            icon: ClipboardList,
            route: adminPatientDetailsGynecologyRecordsRoute,
            colorVariant: "gynac"
        });
    }

    // Add ANC/PNC Visits group only when patient has an active pregnancy
    if (hasActivePregnancy) {
        baseMenuItems.push({
            type: "group",
            label: t("patientDetailsMenu.ancPncVisits"),
            icon: Baby,
            colorVariant: "pregnancy",
            defaultOpen: true,
            children: [
                ...(canViewPregnancy(sessionRole) ? [
                    { label: t("patientDetailsMenu.currentPregnancy"), route: adminPatientDetailsCurrentPregnancyRoute },
                    { label: t("patientDetailsMenu.previousObstetricHistory"), route: adminPatientDetailsObstetricHistoryRoute },
                ] : []),
                { label: t("patientDetailsMenu.medicalHistory"), route: adminPatientDetailsMedicalHistoryRoute },
                { label: t("patientDetailsMenu.ancVisits"), route: adminPatientDetailsAncVisitsRoute },
                { label: t("patientDetailsMenu.investigations"), route: adminPatientDetailsInvestigationsRoute },
                { label: t("patientDetailsMenu.medicalRecord"), route: adminPatientLabRecordsRoute }
            ]
        });
    }

    // Add Visits at the end
    baseMenuItems.push({
        type: "item",
        label: t("patientDetailsMenu.visits"),
        icon: CalendarDays,
        route: adminPatientDetailsConsultationFormRoute,
        colorVariant: "visits"
    });

    return baseMenuItems;
};

// #endregion


// #region PatientMenu

export function PatientMenu() {
    const store = usePatientDetailsStore();
    const sessionStore = useSessionStore();

    return (
        <div className="p-2 bg-surface flex flex-col">
            <div
                className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1"
            >
                {store.t("patientDetailsMenu.sectionTitle")}
            </div>
            <Observer>
                {() => {
                    const menuConfig = getMenuConfig(store.t, store.hasActivePregnancy, sessionStore.adminUser.sessionRole);
                    return (<nav className="flex flex-col gap-1">
                        {menuConfig.map((entry, index) => {
                            if (entry.type === "item") {
                                return (
                                    <MenuItem
                                        key={index}
                                        label={entry.label}
                                        icon={entry.icon}
                                        route={patientDetailsTabRoute(entry.route, store.patientId)}
                                        colorVariant={entry.colorVariant} />
                                );
                            } else {
                                return (
                                    <MenuGroupComponent
                                        key={index}
                                        label={entry.label}
                                        icon={entry.icon}
                                        colorVariant={entry.colorVariant}
                                        defaultOpen={entry.defaultOpen}
                                        children={entry.children}
                                        patientId={store.patientId} />
                                );
                            }
                        })}
                    </nav>);
                }}
            </Observer>
        </div>
    );
}

// #endregion


// #region MenuItem

interface MenuItemProps {
    label: string;
    icon: LucideIcon;
    route: string;
    colorVariant: MenuColorVariant;
}

function MenuItem({
    label,
    icon: Icon,
    route,
    colorVariant
}: MenuItemProps) {
    const location = useLocation();
    const isActive = location.pathname.startsWith(route);

    return (
        <Link
            to={route}
            className={cn(
                "ps-menu-item group",
                `ps-menu-item--${colorVariant}`,
                isActive && "ps-menu-item--active"
            )}
        >
            <div className="ps-menu-item__icon">
                <Icon className="w-4 h-4" />
            </div>
            <span className="ps-menu-item__label">
                {label}
            </span>
        </Link>
    );
}

// #endregion


// #region MenuGroupComponent

interface MenuGroupComponentProps {
    label: string;
    icon: LucideIcon;
    colorVariant: MenuColorVariant;
    defaultOpen: boolean;
    children: SubmenuItem[];
    patientId: string;
}

function MenuGroupComponent({
    label,
    icon: Icon,
    colorVariant,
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
                className={cn(
                    "ps-menu-item group",
                    `ps-menu-item--${colorVariant}`
                )}
            >
                <div className="ps-menu-item__icon">
                    <Icon className="w-4 h-4" />
                </div>
                <span className="ps-menu-item__label">
                    {label}
                </span>
                <ChevronDown
                    className={cn(
                        "w-3.5 h-3.5 text-gray-400 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </button>
            {isOpen && (
                <div className="ps-submenu">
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
                "ps-submenu__item",
                isActive && "ps-submenu__item--active"
            )}
        >
            <span>{label}</span>
        </Link>
    );
}

// #endregion
