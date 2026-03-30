import { patientNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DialogHeader } from "@/ui/components/dialog";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import clsx from "clsx";
import { Baby, Calendar, CalendarPlus, ChevronDown, ChevronUp, FileText, FlaskConical, HelpCircle, History, User, X } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "react-responsive";
import { NavLink, useLocation } from "react-router";
import { useSessionStore } from "@/features/session/context";
import { usePatientLayoutStore } from "./context";
import styles from "./styles.module.css";

//#region Types
type IconColor = "profile" | "appointments" | "medical" | "gynae" | "anc" | "help";
//#endregion


//#region Sub-components

function SectionLabel({ label }: { label: string }) {
    return <div className={styles.sectionLabel}>{label}</div>;
}

function MenuItem({
    to,
    label,
    icon: Icon,
    iconColor,
}: {
    to: string;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    iconColor: IconColor;
}) {
    const location = useLocation();
    const isActive = location.pathname.startsWith(to);

    const iconStyle = {
        color: `var(--patient-icon-${iconColor}-fg)`,
        backgroundColor: `var(--patient-icon-${iconColor}-bg)`,
    };

    const itemStyle = isActive
        ? {
              backgroundColor: `var(--patient-icon-${iconColor}-bg)`,
              borderLeftColor: `var(--patient-icon-${iconColor}-fg)`,
          }
        : undefined;

    return (
        <NavLink
            to={to}
            className={clsx(styles.navItem, isActive && styles.active)}
            style={itemStyle}
        >
            <div className={styles.iconWrapper} style={iconStyle}>
                <Icon size={15} />
            </div>
            <span className={styles.navItemLabel}>{label}</span>
        </NavLink>
    );
}

//#endregion


/** Patient menu items */
export const PatientMenuList = observer(() => {
    const { t } = useTranslation(patientNamespace);
    const sessionStore = useSessionStore();
    const layoutStore = usePatientLayoutStore();
    const patientId = sessionStore.patientUser.userId;

    useEffect(() => {
        if (patientId) {
            layoutStore.fetchVisitVisibility();
        }
    }, [patientId, layoutStore]);

    const location = useLocation();
    const [isAncPncOpen, setIsAncPncOpen] = useState(() => {
        const ancPncRoutes = [
            "/patient/current-pregnancy",
            "/patient/patient-obstetric-history",
            "/patient/visit-history",
        ];
        return ancPncRoutes.some((route) => location.pathname.startsWith(route));
    });

    const hasAncPncSection =
        layoutStore.hasAncVisits ||
        layoutStore.hasCurrentPregnancy ||
        layoutStore.hasObsHistory ||
        layoutStore.hasVisitHistory;

    const ancPncActive = [
        "/patient/current-pregnancy",
        "/patient/patient-obstetric-history",
        "/patient/visit-history",
    ].some((r) => location.pathname.startsWith(r));

    const ancPncIconStyle = {
        color: "var(--patient-icon-anc-fg)",
        backgroundColor: "var(--patient-icon-anc-bg)",
    };

    return (
        <div className={styles.menuList}>

            {/* ACCOUNT */}
            <SectionLabel label="Account" />
            <MenuItem to="/patient/profile" label="My Profile" icon={User} iconColor="profile" />

            {/* APPOINTMENTS */}
            <SectionLabel label="Appointments" />
            <MenuItem to="/patient/new-appointment" label="New Online Appointment" icon={CalendarPlus} iconColor="appointments" />
            <MenuItem to="/patient/appointments" label="Appointment History" icon={Calendar} iconColor="appointments" />

            {/* MEDICAL RECORDS */}
            <SectionLabel label="Medical Records" />
            <MenuItem to="/patient/lab-records" label="Medical Records" icon={FlaskConical} iconColor="medical" />

            {layoutStore.hasGynaeVisits && (
                <MenuItem to="/patient/gynaecology-records" label="Gynaecological Visits" icon={FileText} iconColor="gynae" />
            )}

            {hasAncPncSection && (
                <div className="flex flex-col">
                    <button
                        onClick={() => setIsAncPncOpen(!isAncPncOpen)}
                        className={clsx(
                            styles.navItem,
                            ancPncActive && styles.active,
                            "cursor-pointer justify-between"
                        )}
                        style={
                            ancPncActive
                                ? {
                                      backgroundColor: "var(--patient-icon-anc-bg)",
                                      borderLeftColor: "var(--patient-icon-anc-fg)",
                                  }
                                : undefined
                        }
                    >
                        <div className="flex items-center gap-[10px]">
                            <div className={styles.iconWrapper} style={ancPncIconStyle}>
                                <Baby size={15} />
                            </div>
                            <span className={styles.navItemLabel}>ANC/PNC Visits</span>
                        </div>
                        <div className="shrink-0 text-white/40">
                            {isAncPncOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </div>
                    </button>

                    {isAncPncOpen && (
                        <div className={styles.subItems}>
                            {layoutStore.hasCurrentPregnancy && (
                                <MenuItem
                                    to="/patient/current-pregnancy"
                                    label="Current Obstetric Profile"
                                    icon={Baby}
                                    iconColor="anc"
                                />
                            )}
                            {layoutStore.hasObsHistory && (
                                <MenuItem
                                    to="/patient/patient-obstetric-history"
                                    label="Obstetric History"
                                    icon={History}
                                    iconColor="anc"
                                />
                            )}
                            {layoutStore.hasVisitHistory && (
                                <MenuItem
                                    to="/patient/visit-history"
                                    label="Visit History"
                                    icon={History}
                                    iconColor="anc"
                                />
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* SUPPORT */}
            <SectionLabel label="Support" />
            <MenuItem to="/patient/faqs" label="FAQs" icon={HelpCircle} iconColor="help" />
        </div>
    );
});


/** Persistent desktop sidebar */
function PersistentSidebar() {
    return (
        <aside className="h-full shadow-xs z-50 border-r border-[var(--patient-sidebar-border-color)] w-[var(--patient-sidebar-width)] min-w-[var(--patient-sidebar-width)] bg-[var(--patient-sidebar-bg)] hidden lg:flex flex-col overflow-y-auto">
            <PatientMenuList />
        </aside>
    );
}


/** Mobile drawer sidebar */
function DrawerSidebar() {
    const layoutStore = usePatientLayoutStore();
    const { t } = useTranslation(patientNamespace);

    return (
        <Observer>
            {() => (
                <Drawer
                    open={layoutStore.isDrawerOpen}
                    onOpenChange={(open) => !open && layoutStore.closeDrawer()}
                    direction="left"
                >
                    <DrawerContent className="bg-[var(--patient-sidebar-bg)]">
                        <DialogHeader className="px-4 py-2 border-b border-[var(--patient-sidebar-border-color)] flex flex-row items-center justify-between gap-2">
                            <div>
                                <DialogTitle className="text-lg font-bold mb-0 text-white">{t("navMenu.title")}</DialogTitle>
                                <VisuallyHidden>
                                    <DialogDescription>{t("navMenu.description")}</DialogDescription>
                                </VisuallyHidden>
                            </div>
                            <Button
                                onClick={() => layoutStore.closeDrawer()}
                                variant="ghost"
                                className="shadow-none text-white/70 hover:text-white hover:bg-white/10"
                            >
                                <X className="size-5" />
                            </Button>
                        </DialogHeader>
                        <PatientMenuList />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}


/**
 * Patient Sidebar - Side navigation for patient portal
 */
export function PatientSidebar() {
    const store = usePatientLayoutStore();
    const location = useLocation();

    // Close drawer on navigation
    useEffect(() => {
        store.closeDrawer();
    }, [location.pathname]);

    // Close drawer on Escape key
    useEffect(() => {
        if (!store.isDrawerOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                store.closeDrawer();
            }
        };
        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [store.isDrawerOpen]);

    // Close drawer when screen size changes to desktop (1024px and up)
    const isLgUp = useMediaQuery({ minWidth: 1024 });
    useEffect(() => {
        if (isLgUp && store.isDrawerOpen) {
            store.closeDrawer();
        }
    }, [isLgUp, store.isDrawerOpen]);

    return (
        <Observer>
            {() => (
                <>
                    {isLgUp ? <PersistentSidebar /> : store.isDrawerOpen ? <DrawerSidebar /> : null}
                </>
            )}
        </Observer>
    );
}
