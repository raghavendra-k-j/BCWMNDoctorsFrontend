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
import { makeObservable } from "mobx";
import type { SessionStore } from "../../session/store";
import type { AdminUser } from "@/domain/common/models/admin-user";


type AdminLayoutStoreProps = {
    sessionStore: SessionStore;
}

export class AdminLayoutStore {
    items: BaseNavItem[] = [];
    sessionStore: SessionStore;

    constructor({ sessionStore }: AdminLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.items = this.initItems();
        makeObservable(this, {});
    }

    get user(): AdminUser {
        return this.sessionStore.currentUser as AdminUser;
    }

    cleanup = () => {
        // Cleanup if needed in the future
    };

    onMyProfile = () => {
        console.log("My Profile");
    };

    onChangePassword = () => {
        console.log("Change Password");
    };

    onLogout = () => {
        console.log("Logout");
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