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
            "/patient/visit-history"
        ];
        return ancPncRoutes.some((route) => location.pathname.startsWith(route));
    });

    const NavLinkItem = ({
        to,
        label,
        icon: Icon,
    }: {
        to: string;
        label: string;
        icon: any;
    }) => {
        const isActive = location.pathname.startsWith(to);
        return (
            <NavLink
                to={to}
                onClick={() => { if (isActive) layoutStore.closeDrawer(); }}
                className={clsx(
                    styles.navItem,
                    isActive && styles.active,
                    "flex items-center gap-2 px-3 py-2 rounded-md transition-colors"
                )}
            >
                <Icon className="shrink-0" size={18} />
                <span className={styles.navItemLabel}>{label}</span>
            </NavLink>
        );
    };

    return (
        <div className="flex flex-col gap-1 py-4 px-3">
            <NavLinkItem to="/patient/profile" label="My Profile" icon={User} />
            <NavLinkItem to="/patient/new-appointment" label="New Online Appointment" icon={CalendarPlus} />
            <NavLinkItem to="/patient/appointments" label="Appointment History" icon={Calendar} />
            <NavLinkItem to="/patient/lab-records" label="Medical Records" icon={FlaskConical} />

            {/* Gynaecology Records - Independent and Conditional */}
            {layoutStore.hasGynaeVisits && (
                <NavLinkItem to="/patient/gynaecology-records" label="Gynaecological Visits" icon={FileText} />
            )}

            {/* ANC/PNC visits group - Conditional */}
            {(layoutStore.hasAncVisits || layoutStore.hasCurrentPregnancy || layoutStore.hasObsHistory || layoutStore.hasVisitHistory) && (
                <div className="flex flex-col">
                    <button
                        onClick={() => setIsAncPncOpen(!isAncPncOpen)}
                        className={clsx(
                            styles.navItem,
                            "flex items-center justify-between gap-2 px-3 py-2 rounded-md transition-colors cursor-pointer"
                        )}
                    >
                        <div className="flex items-center gap-2">
                            <Baby className="shrink-0" size={18} />
                            <span className={styles.navItemLabel}>ANC/PNC visits</span>
                        </div>
                        <div className="shrink-0 transition-transform duration-200">
                            {isAncPncOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                    </button>

                    {isAncPncOpen && (
                        <div className="flex flex-col ml-4 border-l border-[var(--patient-sidebar-border-color)]">
                            {layoutStore.hasCurrentPregnancy && (
                                <NavLinkItem
                                    to="/patient/current-pregnancy"
                                    label="Current Obstetric Profile"
                                    icon={Baby}
                                />
                            )}
                            {layoutStore.hasObsHistory && (
                                <NavLinkItem
                                    to="/patient/patient-obstetric-history"
                                    label="Obstetric History"
                                    icon={History}
                                />
                            )}
                            {/* Visit History - Inside ANC/PNC group as requested */}
                            {layoutStore.hasVisitHistory && (
                                <NavLinkItem to="/patient/visit-history" label="ANC/PNC Visits" icon={History} />
                            )}
                        </div>
                    )}
                </div>
            )}

            <NavLinkItem to="/patient/faqs" label="FAQs" icon={HelpCircle} />
        </div>
    );
});

/** Single nav link item */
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
                    <DrawerContent>
                        <DialogHeader className="px-4 py-2 border-b border-default flex flex-row items-center justify-between gap-2">
                            <div>
                                <DialogTitle className="text-lg font-bold mb-0">{t("navMenu.title")}</DialogTitle>
                                <VisuallyHidden>
                                    <DialogDescription>{t("navMenu.description")}</DialogDescription>
                                </VisuallyHidden>
                            </div>
                            <Button
                                onClick={() => layoutStore.closeDrawer()}
                                variant="ghost"
                                className="shadow-none"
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
