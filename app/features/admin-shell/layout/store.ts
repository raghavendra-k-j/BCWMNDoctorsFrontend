import type { StaffUser } from "@/domain/common/models/staff-user";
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
    isDrawerOpen: boolean = false;

    constructor({ sessionStore, navigate }: AdminLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        makeObservable(this, {
            isDrawerOpen: observable,
            openDrawer: action,
            closeDrawer: action,
        });
    }

    get user(): StaffUser {
        return this.sessionStore.currentUser as StaffUser;
    }

    openDrawer() {
        this.isDrawerOpen = true;
    }

    closeDrawer() {
        this.isDrawerOpen = false;
    }

}