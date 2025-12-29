/**
 * Admin Layout Store
 * Manages sidebar collapse state and user session
 */

import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { action, makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

type AdminLayoutStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
}

export class AdminLayoutStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    isSidebarCollapsed: boolean = true;

    constructor({ sessionStore, navigate }: AdminLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        makeObservable(this, {
            isSidebarCollapsed: observable,
            toggleSidebar: action,
        });
    }

    get user(): CurrentStaffUser {
        return this.sessionStore.currentUser as CurrentStaffUser;
    }

    toggleSidebar() {
        this.isSidebarCollapsed = !this.isSidebarCollapsed;
    }
}
