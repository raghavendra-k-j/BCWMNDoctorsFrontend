import { AppError } from "@/core/error/app-error";
import { AppointmentStatus } from "@/domain/appointment/models/appointment-status";
import { QueryAppointmentsReq, QueryAppointmentsRes } from "@/domain/appointment/models/query-appointments-models";
import { queryAppointments } from "@/domain/appointment/services/appointment-service";
import type { PaymentStatus } from "@/domain/payments/models/payment-status";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { routeAppointmentDetailById } from "@/features/shared/utils/appointment-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

type AppointmentsListStoreProps = {
    navigate: NavigateFunction;
}

export class AppointmentsListStore {
    navigate: NavigateFunction;
    paymentStatus: PaymentStatus | null = null;
    status: AppointmentStatus | null = null;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    appointmentsState: DataState<QueryAppointmentsRes> = DataState.init();

    private debouncedLoadAppointments: () => void;

    constructor({ navigate }: AppointmentsListStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            paymentStatus: observable.ref,
            status: observable.ref,
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            appointmentsState: observable.ref,
            changePaymentStatus: action,
            changeStatus: action,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadAppointments = debounce({ callback: () => this.loadAppointments() });
    }

    get appointmentsQueryRes(): QueryAppointmentsRes {
        return this.appointmentsState.value!;
    }

    get appointmentsList() {
        return this.appointmentsState.value.items;
    }

    changePaymentStatus(paymentStatus: PaymentStatus | null) {
        this.paymentStatus = paymentStatus;
        this.currentPage = 1;
        this.loadAppointments();
    }

    changeStatus(status: AppointmentStatus | null) {
        this.status = status;
        this.currentPage = 1;
        this.loadAppointments();
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadAppointments();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadAppointments();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadAppointments();
    }

    async loadAppointments() {
        try {
            runInAction(() => {
                this.appointmentsState = DataState.loading();
            });
            const req: QueryAppointmentsReq = new QueryAppointmentsReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery || null,
                paymentStatus: this.paymentStatus,
                status: this.status,
            });
            const res = (await queryAppointments(req)).getOrThrow();
            runInAction(() => {
                this.appointmentsState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.appointmentsState = DataState.error(appError);
            });
        }
    }

    navigateToAppointmentDetail(id: number): void {
        this.navigate(replaceRouteParams(adminAppointmentDetailsRoute, { appointmentId: id.toString() }));
    }
}