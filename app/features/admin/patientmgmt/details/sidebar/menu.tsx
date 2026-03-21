import { useSessionStore } from "@/features/session/context";
import { canAccessAncPncModule, canCreateObstetricProfile, canViewAncPncMedicalHistory, canViewAncPncVisit, canViewGynaeVisit, canViewObstetricHistory, canViewPatientOverview, canViewPatientMedicalRecords, canViewObstetricProfile } from "@/features/shared/permissions/patient-permissions";
import {
    adminPatientDetailsAncVisitsRoute,
    adminPatientDetailsConsultationFormRoute,
    adminPatientDetailsCurrentPregnancyRoute,
    adminPatientDetailsGynecologyRecordsRoute,
    adminPatientDetailsMedicalHistoryRoute,
    adminPatientDetailsObstetricHistoryRoute,
    adminPatientDetailsOverviewRoute,
    adminPatientDetailsProfileRoute,
    adminPatientLabRecordsRoute
} from "@/features/shared/routes/admin-routes";
import { cn } from "@/ui/utils/cn";
import {
    Baby,
    ChevronDown,
    ChevronRight,
    ClipboardList,
    FileText,
    Folder,
    History,
    LayoutDashboard,
    Plus,
    Stethoscope,
    User,
    type LucideIcon
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { usePatientDetailsStore } from "../context";
import { patientDetailsTabRoute } from "../utils";

export function PatientMenu() {
    const store = usePatientDetailsStore();
    const sessionStore = useSessionStore();
    const location = useLocation();
    
    // Check if any ANC route is active to auto-expand
    const isAncRouteActive = (patientId: string) => {
        const routes = [
            adminPatientDetailsCurrentPregnancyRoute,
            adminPatientDetailsObstetricHistoryRoute,
            adminPatientDetailsMedicalHistoryRoute,
            adminPatientLabRecordsRoute,
            adminPatientDetailsAncVisitsRoute,
            adminPatientDetailsConsultationFormRoute
        ];
        return routes.some(route => location.pathname.startsWith(patientDetailsTabRoute(route, patientId)));
    };

    const [isAncOpen, setIsAncOpen] = useState(false);

    return (
        <Observer>
            {() => {
                const { t, patientId, hasActivePregnancy } = store;
                const { sessionRole } = sessionStore.adminUser;
                const isActive = (route: string) => location.pathname.startsWith(patientDetailsTabRoute(route, patientId));

                // Auto-expand if on an ANC route, but only once on mount or if needed logic requires it
                useEffect(() => {
                    if (isAncRouteActive(patientId)) {
                        setIsAncOpen(true);
                    }
                }, []);

                return (
                    <div className="flex flex-col">
                        <MenuItem
                            icon={User}
                            label={t("patientDetailsMenu.profile")}
                            to={patientDetailsTabRoute(adminPatientDetailsProfileRoute, patientId)}
                            isActive={isActive(adminPatientDetailsProfileRoute)}
                            iconColor="text-indigo-600"
                            iconBg="bg-indigo-50"
                        />
                        
                        {canViewPatientOverview(sessionRole) && (
                            <MenuItem
                                icon={LayoutDashboard}
                                label={t("patientDetailsMenu.overview")}
                                to={patientDetailsTabRoute(adminPatientDetailsOverviewRoute, patientId)}
                                isActive={isActive(adminPatientDetailsOverviewRoute)}
                                iconColor="text-blue-600"
                                iconBg="bg-blue-50"
                            />
                        )}

                        {canViewPatientMedicalRecords(sessionRole) && (
                            <MenuItem
                                icon={Folder}
                                label={t("patientDetailsMenu.medicalRecord")}
                                to={patientDetailsTabRoute(adminPatientLabRecordsRoute, patientId)}
                                isActive={isActive(adminPatientLabRecordsRoute)}
                                iconColor="text-rose-600"
                                iconBg="bg-rose-50"
                            />
                        )}

                        {!hasActivePregnancy && canCreateObstetricProfile(sessionRole) && (
                            <MenuItem
                                icon={Plus}
                                label={t("patientDetailsMenu.addPregnancy")}
                                to={patientDetailsTabRoute(adminPatientDetailsCurrentPregnancyRoute, patientId)}
                                isActive={isActive(adminPatientDetailsCurrentPregnancyRoute)}
                                iconColor="text-teal-600"
                                iconBg="bg-teal-50"
                            />
                        )}

                        {canViewGynaeVisit(sessionRole) && (
                            <MenuItem
                                icon={ClipboardList}
                                label={t("patientDetailsMenu.gynaecologicalVisits")}
                                to={patientDetailsTabRoute(adminPatientDetailsGynecologyRecordsRoute, patientId)}
                                isActive={isActive(adminPatientDetailsGynecologyRecordsRoute)}
                                iconColor="text-purple-600"
                                iconBg="bg-purple-50"
                            />
                        )}

                        {hasActivePregnancy && canAccessAncPncModule(sessionRole) && (
                            <>
                                <MenuItem
                                    icon={Baby}
                                    label={t("patientDetailsMenu.ancPncVisits")}
                                    onClick={() => setIsAncOpen(!isAncOpen)}
                                    iconColor="text-orange-600"
                                    iconBg="bg-orange-50"
                                    actionIcon={isAncOpen ? ChevronDown : ChevronRight}
                                />
                                
                                {isAncOpen && (
                                    <div className="flex flex-col gap-1 ml-1 pl-2 border-l-2 border-orange-200">
                                        {canViewObstetricProfile(sessionRole) && (
                                            <MenuItem
                                                icon={Baby}
                                                label={t("patientDetailsMenu.currentPregnancy")}
                                                to={patientDetailsTabRoute(adminPatientDetailsCurrentPregnancyRoute, patientId)}
                                                isActive={isActive(adminPatientDetailsCurrentPregnancyRoute)}
                                                iconColor="text-orange-600"
                                                iconBg="bg-orange-50"
                                            />
                                        )}
                                        {canViewObstetricHistory(sessionRole) && (
                                            <MenuItem
                                                icon={History}
                                                label={t("patientDetailsMenu.previousObstetricHistory")}
                                                to={patientDetailsTabRoute(adminPatientDetailsObstetricHistoryRoute, patientId)}
                                                isActive={isActive(adminPatientDetailsObstetricHistoryRoute)}
                                                iconColor="text-orange-600"
                                                iconBg="bg-orange-50"
                                            />
                                        )}

                                        {canViewAncPncMedicalHistory(sessionRole) && (
                                            <MenuItem
                                                icon={Stethoscope}
                                                label={t("patientDetailsMenu.medicalHistory")}
                                                to={patientDetailsTabRoute(adminPatientDetailsMedicalHistoryRoute, patientId)}
                                                isActive={isActive(adminPatientDetailsMedicalHistoryRoute)}
                                                iconColor="text-orange-600"
                                                iconBg="bg-orange-50"
                                            />
                                        )}

                                        {canViewAncPncVisit(sessionRole) && (
                                            <MenuItem
                                                icon={FileText}
                                                label={t("patientDetailsMenu.ancVisits")}
                                                to={patientDetailsTabRoute(adminPatientDetailsConsultationFormRoute, patientId)}
                                                isActive={isActive(adminPatientDetailsConsultationFormRoute)}
                                                iconColor="text-orange-600"
                                                iconBg="bg-orange-50"
                                            />
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

interface MenuItemProps {
    label: string;
    icon: LucideIcon;
    to?: string;
    onClick?: () => void;
    isActive?: boolean;
    iconColor: string;
    iconBg: string;
    actionIcon?: LucideIcon;
}

function MenuItem({
    label,
    icon: Icon,
    to,
    onClick,
    isActive,
    iconColor,
    iconBg,
    actionIcon: ActionIcon
}: MenuItemProps) {
    const baseStyles = cn(
        "group flex items-center justify-between w-full px-2 py-1 text-[13px] font-medium transition-colors select-none cursor-pointer",
        isActive
            ? "bg-primary-600 text-white shadow-sm"
            : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
    );

    const iconBoxStyles = cn(
        "flex items-center justify-center size-6 rounded-md transition-colors mr-3",
        isActive ? "text-white" : cn(iconBg, iconColor, "group-hover:bg-white")
    );

    const content = (
        <>
            <div className="flex items-center min-w-0">
                <div className={iconBoxStyles}>
                    <Icon className="size-3.5" />
                </div>
                <span className="whitespace-normal break-words">{label}</span>
            </div>
            {ActionIcon && <ActionIcon className="size-3.5 text-neutral-400 group-hover:text-neutral-600" />}
        </>
    );

    if (to) {
        return <Link to={to} className={baseStyles}>{content}</Link>;
    }

    return <button type="button" onClick={onClick} className={baseStyles}>{content}</button>;
}
