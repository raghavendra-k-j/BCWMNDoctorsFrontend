/**
 * Patient Layout Store
 */

import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import { action, makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

type PatientLayoutStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
}

export class PatientLayoutStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    isDrawerOpen: boolean = false;

    constructor({ sessionStore, navigate }: PatientLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        makeObservable(this, {
            isDrawerOpen: observable,
            openDrawer: action,
            closeDrawer: action,
        });
    }

    get user(): CurrentPatientUser {
        return this.sessionStore.currentUser as CurrentPatientUser;
    }

    openDrawer() {
        this.isDrawerOpen = true;
    }

    closeDrawer() {
        this.isDrawerOpen = false;
    }
}
