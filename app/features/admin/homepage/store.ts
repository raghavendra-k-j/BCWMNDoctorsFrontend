import { formatFullName } from "@/core/utils/name";
import type { SessionStore } from "@/features/session/store";
import type { TFunction } from "i18next";
import { createContext, useContext } from "react";

export const AdminHomePageContext = createContext<AdminHomePageStore | null>(null);
export function useAdminHomePageContext(): AdminHomePageStore {
    const context = useContext(AdminHomePageContext);
    if (!context) {
        throw new Error("useAdminHomePageContext must be used within AdminHomePageContext.Provider");
    }
    return context;
}

export class AdminHomePageStore {

    readonly t: TFunction;
    readonly sessionStore: SessionStore;

    constructor({ t, sessionStore }: { t: TFunction; sessionStore: SessionStore }) {
        this.t = t;
        this.sessionStore = sessionStore;
    }

    mount() {}

    unmount() {}

    get actor() {
        return this.sessionStore.adminUser;
    }

    get userName(): string {
        return formatFullName(this.actor.firstName, this.actor.lastName, this.actor.salutation);
    }
}
