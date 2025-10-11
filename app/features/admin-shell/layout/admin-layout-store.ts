import {
    Home,
    Calendar,
    User,
    Users,
    Settings,
    Shield,
    Building,
    Plus,
    CalendarDays,
    Clock,
} from "lucide-react";
import { BaseNavItem, NavItem, NavItemActionType, NavSection, NavDivider } from "./admin-layout-models";
import { makeObservable, observable, action } from "mobx";
import type { SessionStore } from "../../session/store";
import type { AdminUser } from "@/domain/common/models/admin-user";
import { getAdminLoginPath } from "@/ui/utils/auth-nav-util";
import type { NavigateFunction } from "react-router";


type AdminLayoutStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
}

export class AdminLayoutStore {
    items: BaseNavItem[] = [];
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    isDrawerOpen: boolean = false;

    constructor({ sessionStore, navigate }: AdminLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.items = this.initItems();
        makeObservable(this, {
            isDrawerOpen: observable,
            toggleDrawer: action,
            closeDrawer: action,
            setDrawerOpen: action,
        });
    }

    get user(): AdminUser {
        return this.sessionStore.currentUser as AdminUser;
    }

    cleanup = () => {
        // Cleanup if needed in the future
    };

    toggleDrawer = () => {
        this.isDrawerOpen = !this.isDrawerOpen;
    };

    closeDrawer = () => {
        this.isDrawerOpen = false;
    };

    setDrawerOpen = (open: boolean) => {
        this.isDrawerOpen = open;
    };

    onMyProfile = () => {
        console.log("My Profile");
    };

    onChangePassword = () => {
        console.log("Change Password");
    };

    onLogout = () => {
        this.sessionStore.updateSession({ currentUser: null, authToken: null });
        this.navigate(getAdminLoginPath());
    };

    private initItems(): BaseNavItem[] {
        const items: BaseNavItem[] = [];

        items.push(
            new NavItem({
                id: "home",
                label: "Home",
                icon: Home,
                actionType: NavItemActionType.LINK,
                data: "/admin/home",
            })
        );

        items.push(new NavDivider({ id: "divider-after-home" }));

        const appointmentsSection = new NavSection({
            id: "appointments",
            label: "Appointments",
            items: [
                new NavItem({
                    id: "upsert-appointment",
                    label: "New Appointment",
                    icon: Plus,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/new-appointment",
                }),
                new NavItem({
                    id: "my-appointments",
                    label: "My Appointments",
                    icon: CalendarDays,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/myappointments",
                }),
                new NavItem({
                    id: "appointments",
                    label: "All Appointments",
                    icon: Calendar,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/appointments",
                }),
                new NavItem({
                    id: "availability-calendar",
                    label: "Practitioners Calendar",
                    icon: Clock,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/availability-calendar",
                }),
                new NavItem({
                    id: "my-availability",
                    label: "My Availability",
                    icon: Calendar,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/my-availability",
                }),
            ],
        });

        items.push(appointmentsSection);

        items.push(new NavDivider({ id: "divider-after-appointments" }));

        const patientsSection = new NavSection({
            id: "patients",
            label: "Patients",
            items: [
                new NavItem({
                    id: "upsert-patient",
                    label: "New Patient",
                    icon: User,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/upsertpatient",
                }),
                new NavItem({
                    id: "patients",
                    label: "Patients",
                    icon: Users,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/patients",
                }),
            ],
        });

        items.push(patientsSection);

        items.push(new NavDivider({ id: "divider-after-patients" }));

        const managementSection = new NavSection({
            id: "management",
            label: "Administration",
            items: [
                new NavItem({
                    id: "users",
                    label: "Users",
                    icon: Users,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/users",
                }),
                new NavItem({
                    id: "roles",
                    label: "Roles",
                    icon: Shield,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/roles",
                }),
                new NavItem({
                    id: "facilities",
                    label: "Facilities",
                    icon: Building,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/facilities",
                }),
                new NavItem({
                    id: "settings",
                    label: "Settings",
                    icon: Settings,
                    actionType: NavItemActionType.LINK,
                    data: "/admin/settings",
                }),
            ],
        });

        items.push(managementSection);

        return items;
    }
}