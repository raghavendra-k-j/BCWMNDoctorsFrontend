import { Home, Calendar, User } from "lucide-react";
import { BaseNavItem, NavItem, NavItemActionType } from "./patient-layout-models";
import { makeObservable } from "mobx";
import type { SessionStore } from "../../session/store";
import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";

type PatientLayoutStoreProps = {
    sessionStore: SessionStore;
}

export class PatientLayoutStore {
    items: BaseNavItem[] = [];
    sessionStore: SessionStore;

    constructor({ sessionStore }: PatientLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.items = this.initItems();
        makeObservable(this, {});
    }

    get user(): CurrentPatientUser {
        return this.sessionStore.currentUser as CurrentPatientUser;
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

        // Home - First option
        items.push(
            new NavItem({
                id: "home",
                label: "Home",
                icon: Home,
                actionType: NavItemActionType.LINK,
                data: "/patient/home",
            })
        );

        // Appointments - Second option
        items.push(
            new NavItem({
                id: "appointments",
                label: "Appointments",
                icon: Calendar,
                actionType: NavItemActionType.LINK,
                data: "/patient/appointments",
            })
        );

        // My Profile - Third option
        items.push(
            new NavItem({
                id: "profile",
                label: "My Profile",
                icon: User,
                actionType: NavItemActionType.LINK,
                data: "/patient/profile",
            })
        );

        return items;
    }
}
