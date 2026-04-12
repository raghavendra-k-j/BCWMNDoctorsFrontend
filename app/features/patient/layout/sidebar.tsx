import {
    AppSidebar,
    SidebarMenuItem,
    SidebarSectionLabel,
} from "@/features/common/app-layout";
import { useSessionStore } from "@/features/session/context";
import { patientNamespace } from "@/i18n/namespaces";
import { Baby, Calendar, CalendarPlus, FileText, HelpCircle, History, User } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { useTranslation } from "react-i18next";
import { usePatientLayoutStore } from "./context";

/** Patient menu items */
export const PatientMenuList = observer(({ isCollapsed, onActiveClick }: {
    isCollapsed: boolean;
    onActiveClick: () => void;
}) => {
    const sessionStore = useSessionStore();
    const layoutStore = usePatientLayoutStore();
    const patientId = sessionStore.patientUser.userId;

    useEffect(() => {
        if (patientId) {
            layoutStore.fetchVisitVisibility();
        }
    }, [patientId, layoutStore]);

    const hasAncPncSection =
        layoutStore.hasAncVisits ||
        layoutStore.hasCurrentPregnancy ||
        layoutStore.hasObsHistory ||
        layoutStore.hasVisitHistory;

    return (
        <>
            <SidebarMenuItem
                to="/patient/profile"
                label="My Profile"
                icon={User}
                iconColor="home"
                isCollapsed={isCollapsed}
                onActiveClick={onActiveClick}
            />

            <SidebarSectionLabel label="Appointments" isCollapsed={isCollapsed} />

            <SidebarMenuItem
                to="/patient/new-appointment"
                label="New Online Appointment"
                icon={CalendarPlus}
                iconColor="appointments"
                isCollapsed={isCollapsed}
                onActiveClick={onActiveClick}
            />
            <SidebarMenuItem
                to="/patient/appointments"
                label="Appointment History"
                icon={Calendar}
                iconColor="appointments"
                isCollapsed={isCollapsed}
                onActiveClick={onActiveClick}
            />

            <SidebarSectionLabel label="Records" isCollapsed={isCollapsed} />

            <SidebarMenuItem
                to="/patient/lab-records"
                label="Medical Records"
                icon={FileText}
                iconColor="patients"
                isCollapsed={isCollapsed}
                onActiveClick={onActiveClick}
            />

            {layoutStore.hasGynaeVisits && (
                <SidebarMenuItem
                    to="/patient/gynaecology-records"
                    label="Gynaecological Visits"
                    icon={FileText}
                    iconColor="patients"
                    isCollapsed={isCollapsed}
                    onActiveClick={onActiveClick}
                />
            )}

            {hasAncPncSection && (
                <SidebarSectionLabel label="ANC/PNC Visits" isCollapsed={isCollapsed} />
            )}

            {layoutStore.hasCurrentPregnancy && (
                <SidebarMenuItem
                    to="/patient/current-pregnancy"
                    label="Current Obstetric Profile"
                    icon={Baby}
                    iconColor="patients"
                    isCollapsed={isCollapsed}
                    onActiveClick={onActiveClick}
                />
            )}

            {layoutStore.hasObsHistory && (
                <SidebarMenuItem
                    to="/patient/patient-obstetric-history"
                    label="Obstetric History"
                    icon={History}
                    iconColor="patients"
                    isCollapsed={isCollapsed}
                    onActiveClick={onActiveClick}
                />
            )}

            {(layoutStore.hasAncVisits || layoutStore.hasVisitHistory) && (
                <SidebarMenuItem
                    to="/patient/visit-history"
                    label="ANC/PNC Visits"
                    icon={History}
                    iconColor="patients"
                    isCollapsed={isCollapsed}
                    onActiveClick={onActiveClick}
                />
            )}

            <SidebarSectionLabel label="Support" isCollapsed={isCollapsed} />

            <SidebarMenuItem
                to="/patient/faqs"
                label="FAQs"
                icon={HelpCircle}
                iconColor="administration"
                isCollapsed={isCollapsed}
                onActiveClick={onActiveClick}
            />
        </>
    );
});

/**
 * Patient Sidebar - Side navigation for patient portal
 */
export function PatientSidebar() {
    const store = usePatientLayoutStore();
    const { t } = useTranslation(patientNamespace);
    const isLgUp = useMediaQuery({ minWidth: 1024 });

    return (
        <Observer>
            {() => {
                const menuIsCollapsed = isLgUp ? store.isSidebarCollapsed : false;

                return (
                    <AppSidebar
                        isCollapsed={store.isSidebarCollapsed}
                        onToggleCollapse={() => store.toggleSidebar()}
                        isDrawerOpen={store.isDrawerOpen}
                        onCloseDrawer={() => store.closeDrawer()}
                        collapseLabel="Collapse Sidebar"
                        expandLabel="Expand Sidebar"
                        drawerTitle="Menu"
                        drawerDescription={t("navMenu.description")}
                    >
                        <PatientMenuList
                            isCollapsed={menuIsCollapsed}
                            onActiveClick={() => store.closeDrawer()}
                        />
                    </AppSidebar>
                );
            }}
        </Observer>
    );
}
