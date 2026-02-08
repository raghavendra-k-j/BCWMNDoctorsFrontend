import { formatFullName } from "@/core/utils/name";
import { queryApptList } from "@/domain/appt/services/apptmgmt-service";
import type { SessionStore } from "@/features/session/store";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import type { ApptStatusCounts } from "@/domain/appt/models/query-appt-models";
import type { TFunction } from "i18next";
import { createContext, useContext } from "react";

export const AdminHomePageContext = createContext<AdminHomePageStore | null>(null);

export function useAdminHomePageContext(): AdminHomePageStore {
    const context = useContext(AdminHomePageContext);
    if (!context) {
        throw new Error("useAdminHomePageContext must be used within AdminHomepageView");
    }
    return context;
}

export class AdminHomePageStore {
    t: TFunction;
    sessionStore: SessionStore;
    apptStatusCounts: ApptStatusCounts | null = null;
    todayAppointments: ApptListItem[] = [];
    isLoadingApptCounts = false;
    isLoadingAppointments = false;

    constructor({ t, sessionStore }: { t: TFunction; sessionStore: SessionStore }) {
        this.t = t;
        this.sessionStore = sessionStore;
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    get userName(): string {
        return formatFullName(this.actor.firstName, this.actor.lastName, this.actor.salutation);
    }

    get staffId(): number {
        return parseInt(this.actor.staffId, 10);
    }

    get todayStart(): Date {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    }

    get todayEnd(): Date {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    }

    async fetchTodayApptCounts(): Promise<void> {
        this.isLoadingApptCounts = true;
        try {
            const result = await queryApptList({
                doctorId: this.staffId,
                startsAt: this.todayStart,
                endsAt: this.todayEnd,
                pageNumber: 1,
                pageSize: 1,
                sort: null,
                patientId: null,
                derivedStatuses: null,
                derivedPaymentStatuses: null,
                filterStatus: null,
                createdById: null,
                createdFrom: null,
                createdTo: null,
                query: null,
            });
            if (result.isData()) {
                this.apptStatusCounts = result.getData().statusCounts;
            }
        } finally {
            this.isLoadingApptCounts = false;
        }
    }

    async fetchTodayAppointments(): Promise<void> {
        this.isLoadingAppointments = true;
        try {
            const result = await queryApptList({
                doctorId: this.staffId,
                startsAt: this.todayStart,
                endsAt: this.todayEnd,
                pageNumber: 1,
                pageSize: 100,
                sort: [{ field: "slotStartsAt", direction: "ASC" }],
                patientId: null,
                derivedStatuses: null,
                derivedPaymentStatuses: null,
                filterStatus: null,
                createdById: null,
                createdFrom: null,
                createdTo: null,
                query: null,
            });
            if (result.isData()) {
                this.todayAppointments = result.getData().content;
            }
        } finally {
            this.isLoadingAppointments = false;
        }
    }

    mount() {}

    unmount() {}
}
