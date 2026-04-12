/**
 * Admin Layout Store
 */

import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { action, makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

const ADMIN_SIDEBAR_EXPANDED_KEY = "is_admin_sidebar_expanded";

type AdminLayoutStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
}

export class AdminLayoutStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    isSidebarCollapsed: boolean;
    isDrawerOpen: boolean = false;

    constructor({ sessionStore, navigate }: AdminLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;

        const isExpanded = localStorage.getItem(ADMIN_SIDEBAR_EXPANDED_KEY);
        this.isSidebarCollapsed = isExpanded === "false";

        makeObservable(this, {
            isSidebarCollapsed: observable,
            isDrawerOpen: observable,
            toggleSidebar: action,
            openDrawer: action,
            closeDrawer: action,
        });
    }

    get user(): CurrentStaffUser {
        return this.sessionStore.currentUser as CurrentStaffUser;
    }

    toggleSidebar() {
        this.isSidebarCollapsed = !this.isSidebarCollapsed;
        localStorage.setItem(ADMIN_SIDEBAR_EXPANDED_KEY, String(!this.isSidebarCollapsed));
    }

    openDrawer() {
        this.isDrawerOpen = true;
    }

    closeDrawer() {
        this.isDrawerOpen = false;
    }
}
