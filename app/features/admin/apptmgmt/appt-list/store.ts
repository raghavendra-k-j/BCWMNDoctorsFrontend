import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";
export enum ApptListTabStatus {
    ALL = "All",
    TENTATIVE = "Tentative",
    CONFIRMED = "Confirmed",
    COMPLETED = "Completed",
    CANCELLED = "Cancelled"
}

import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import type { ApptListPagedRes, ApptStatusCounts, QueryApptListReq } from "@/domain/appt/models/query-appt-models";
import { queryApptList } from "@/domain/appt/services/apptmgmt-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminAppointmentDetailsRoute, adminAppointmentReportUploadRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//#region Context, Hooks and Types
export const ApptListContext = createContext<ApptListStore | null>(null);

export function useApptListStore() {
    const context = useContext(ApptListContext);
    if (!context) {
        throw new Error("useApptListStore must be used within an ApptListContext.Provider");
    }
    return context;
}

export type ApptListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
};



//#endregion

//#region Store
export class ApptListStore {
    // Dependencies
    readonly t: TFunction;
    readonly navigate: NavigateFunction;
    readonly sessionStore: SessionStore;

    // State: Search & Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State: Filters
    apptDerivedStatuses: ApptDerivedStatus[] = [];
    apptDerivedPaymentStatuses: ApptDerivedPaymentStatus[] = [];

    // State: Data
    apptsListState: DataState<ApptListPagedRes<ApptListItem>> = DataState.init();

    // State: Selection & Dialogs
    cancelDialogOpen: boolean = false;
    rescheduleDialogOpen: boolean = false;
    selectedApptId: string | null = null;

    // State: Tabs
    activeTabStatus: ApptListTabStatus = ApptListTabStatus.ALL;

    private debounceLoadAppts: () => void;

    constructor({ t, navigate, sessionStore }: ApptListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            // Search & Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,

            // Filters
            apptDerivedStatuses: observable.shallow,
            apptDerivedPaymentStatuses: observable.shallow,
            hasSearchOrFilters: computed,
            statusCounts: computed,

            // Data
            apptsListState: observable.ref,

            // Selection & Dialogs
            cancelDialogOpen: observable,
            rescheduleDialogOpen: observable,
            selectedApptId: observable,
            setApptCancelDialogOpen: action,
            setApptRescheduleDialogOpen: action,

            // Tabs
            activeTabStatus: observable,
            changeActiveTabStatus: action,
        });

        this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
    }

    //#region Lifecycle
    mount() {
        if (this.apptsListState.isInit) {
            this.loadAppts();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Computed
    get actor() {
        return this.sessionStore.adminUser;
    }

    get apptListStateValue() {
        return this.apptsListState.value!;
    }

    get hasSearchOrFilters() {
        return (
            !!this.searchQuery ||
            this.apptDerivedStatuses.length > 0 ||
            this.apptDerivedPaymentStatuses.length > 0
        );
    }

    /**
     * Gets the status counts from the latest API response
     */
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
    //#endregion

    //#region Actions: Search & Pagination
    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
            this.debounceLoadAppts();
        }, true);
    }

    changePageNumber(pageNumber: number) {
        this.currentPage = pageNumber;
        this.loadAppts();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }

    changeActiveTabStatus(status: ApptListTabStatus) {
        this.activeTabStatus = status;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }
    //#endregion

    //#region Actions: Data Loading
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceLoadAppts();
        } else {
            this.loadAppts();
        }
    }

    async loadAppts() {
        try {
            runInAction(() => {
                this.apptsListState = DataState.loading();
            });

            // Map Tab Status to API Status Filters
            let mappedStatusFilters: ApptDerivedStatus[] | null = null;
            if (this.activeTabStatus !== ApptListTabStatus.ALL) {
                switch (this.activeTabStatus) {
                    case ApptListTabStatus.TENTATIVE:
                        mappedStatusFilters = [ApptDerivedStatus.PAYMENT_PENDING];
                        break;
                    case ApptListTabStatus.CONFIRMED:
                        mappedStatusFilters = [ApptDerivedStatus.CONFIRMED];
                        break;
                    case ApptListTabStatus.COMPLETED:
                        mappedStatusFilters = [ApptDerivedStatus.COMPLETED];
                        break;
                    case ApptListTabStatus.CANCELLED:
                        mappedStatusFilters = [ApptDerivedStatus.CANCELLED, ApptDerivedStatus.RESERVATION_EXPIRED];
                        break;
                }
            } else if (this.apptDerivedStatuses.length > 0) {
                mappedStatusFilters = this.apptDerivedStatuses;
            }

            const req: QueryApptListReq = {
                query: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                doctorId: null,
                patientId: null,
                derivedStatuses: mappedStatusFilters,
                derivedPaymentStatuses: this.apptDerivedPaymentStatuses.length > 0 ? this.apptDerivedPaymentStatuses : null,
                filterStatus: null,
                sort: null,
                startsAt: null,
                endsAt: null,
                createdById: null,
                createdFrom: null,
                createdTo: null
            };
            const apptListRes = (await queryApptList(req)).getOrThrow();
            runInAction(() => {
                this.apptsListState = DataState.data(apptListRes);
            });
        }
        catch (error) {
            logger.error("Error loading appointments", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Actions: Dialogs
    setApptCancelDialogOpen(apptId: string | null) {
        runInAction(() => {
            if (apptId) {
                this.selectedApptId = apptId;
                this.cancelDialogOpen = true;
            } else {
                this.cancelDialogOpen = false;
                this.selectedApptId = null;
            }
        });
    }

    onAppointmentCancelled() {
        this.setApptCancelDialogOpen(null);
        this.loadAppts();
    }

    setApptRescheduleDialogOpen(apptId: string | null) {
        runInAction(() => {
            if (apptId) {
                this.selectedApptId = apptId;
                this.rescheduleDialogOpen = true;
            } else {
                this.rescheduleDialogOpen = false;
                this.selectedApptId = null;
            }
        });
    }


    onAppointmentRescheduled() {
        this.setApptRescheduleDialogOpen(null);
        this.loadAppts();
    }
    //#endregion

    //#region Actions: Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(buildRouteUrl(adminAppointmentDetailsRoute, { pathParams: { apptId } }));
    }

    navigateToUploadReport(apptId: string) {
        this.navigate(buildRouteUrl(adminAppointmentReportUploadRoute, { pathParams: { apptId: apptId } }));
    }
    //#endregion
}
//#endregion