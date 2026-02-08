import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import type { ApptListPagedRes, ApptStatusCounts, QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { queryApptList } from "@/domain/appt/services/apptmgmt-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

export enum SummaryTabStatus {
    CONFIRMED = "CONFIRMED",
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
}

export const AppointmentsSummaryContext = createContext<AppointmentsSummaryStore | null>(null);

export function useAppointmentsSummaryStore(): AppointmentsSummaryStore {
    const context = useContext(AppointmentsSummaryContext);
    if (!context) {
        throw new Error("useAppointmentsSummaryStore must be used within AppointmentsSummaryView");
    }
    return context;
}

export class AppointmentsSummaryStore {
    t: TFunction;
    sessionStore: SessionStore;

    // Observables
    activeTabStatus: SummaryTabStatus = SummaryTabStatus.CONFIRMED;
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();
    todayDate = new Date();

    constructor({ t, sessionStore }: { t: TFunction; sessionStore: SessionStore }) {
        this.t = t;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            activeTabStatus: observable,
            apptsListState: observable.ref,
            isDoctor: computed,
            staffId: computed,
            statusCounts: computed,
            filteredAppointments: computed,
            activeTabCount: computed,
            activeTabLabel: computed,
            hasLoaded: computed,
            isLoading: computed,
            changeActiveTabStatus: action,
        });
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    get isDoctor() {
        return this.actor.sessionRole.type.isDoctor;
    }

    get staffId() {
        return parseInt(this.actor.staffId, 10);
    }

    get statusCounts(): ApptStatusCounts {
        if (this.apptsListState.isLoaded && this.apptsListState.value) {
            return this.apptsListState.value.statusCounts;
        }
        return {
            paymentPending: 0,
            reservationExpired: 0,
            confirmed: 0,
            cancelled: 0,
            completed: 0,
        };
    }

    get filteredAppointments(): ApptListItem[] {
        if (!this.apptsListState.isLoaded) return [];
        return this.apptsListState.value.content;
    }

    get activeTabCount(): number {
        const counts = this.statusCounts;
        switch (this.activeTabStatus) {
            case SummaryTabStatus.PENDING:
                return counts.paymentPending;
            case SummaryTabStatus.CONFIRMED:
                return counts.confirmed;
            case SummaryTabStatus.COMPLETED:
                return counts.completed;
            case SummaryTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
            default:
                return 0;
        }
    }

    get activeTabLabel(): string {
        switch (this.activeTabStatus) {
            case SummaryTabStatus.PENDING:
                return this.t("appointmentsSummary.tabs.pending");
            case SummaryTabStatus.CONFIRMED:
                return this.t("appointmentsSummary.tabs.confirmed");
            case SummaryTabStatus.COMPLETED:
                return this.t("appointmentsSummary.tabs.completed");
            case SummaryTabStatus.CANCELLED:
                return this.t("appointmentsSummary.tabs.cancelled");
            default:
                return "";
        }
    }

    get hasLoaded(): boolean {
        return this.apptsListState.isLoaded;
    }

    get isLoading(): boolean {
        return this.apptsListState.isLoading;
    }

    @action
    changeActiveTabStatus(status: SummaryTabStatus) {
        this.activeTabStatus = status;
        this.loadAppointments();
    }

    async loadAppointments() {
        try {
            runInAction(() => {
                this.apptsListState = DataState.loading();
            });

            // Map summary tab status to API derived statuses
            let mappedStatusFilters: ApptDerivedStatus[] | null = null;
            switch (this.activeTabStatus) {
                case SummaryTabStatus.PENDING:
                    mappedStatusFilters = [ApptDerivedStatus.PAYMENT_PENDING];
                    break;
                case SummaryTabStatus.CONFIRMED:
                    mappedStatusFilters = [ApptDerivedStatus.CONFIRMED];
                    break;
                case SummaryTabStatus.COMPLETED:
                    mappedStatusFilters = [ApptDerivedStatus.COMPLETED];
                    break;
                case SummaryTabStatus.CANCELLED:
                    mappedStatusFilters = [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED];
                    break;
            }

            // Set today's date range (00:00:00 to 23:59:59)
            const todayStart = new Date(this.todayDate);
            todayStart.setHours(0, 0, 0, 0);
            const todayEnd = new Date(this.todayDate);
            todayEnd.setHours(23, 59, 59, 999);

            const req: QueryApptListReq = {
                doctorId: this.staffId,
                startsAt: todayStart,
                endsAt: todayEnd,
                pageNumber: 1,
                pageSize: 100,
                sort: [{ field: "slotStartsAt", direction: "ASC" }],
                derivedStatuses: mappedStatusFilters,
                patientId: null,
                derivedPaymentStatuses: null,
                filterStatus: null,
                query: null,
                createdById: null,
                createdFrom: null,
                createdTo: null,
            };

            const result = await queryApptList(req);
            if (result.isData()) {
                runInAction(() => {
                    this.apptsListState = DataState.data(result.getData());
                });
            } else {
                throw new Error("Failed to load appointments");
            }
        } catch (error) {
            logger.error("Error loading appointments", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
        }
    }

    mount() {
        this.loadAppointments();
    }

    unmount() {}
}
