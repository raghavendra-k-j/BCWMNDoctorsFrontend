import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

type AppointmentsListStoreProps = {
    navigate: NavigateFunction;
}

export interface AppointmentItem {
    Appointment_id: number;
    patient_name: string;
    doctor_name: string;
    date?: string;
    time?: string;
    paymentStatus: string;
    report?: string;
    status?: "Completed" | "Upcoming" | "Rescheduled" | "Cancelled";
}

export class AppointmentsListStore {
    navigate: NavigateFunction;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    appointmentsState: DataState<AppointmentItem[]> = DataState.init();

    private debouncedLoadAppointments: () => void;

    constructor({ navigate }: AppointmentsListStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            appointmentsState: observable.ref,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadAppointments = debounce({ callback: () => this.loadAppointments() });
        this.loadAppointments();
    }

    get appointments(): AppointmentItem[] {
        return this.appointmentsState.value || [];
    }

    get filteredAppointments(): AppointmentItem[] {
        if (!this.appointmentsState.isLoaded) return [];
        
        const term = this.searchQuery.toLowerCase();
        return this.appointments.filter((item) => {
            return (
                item.patient_name.toLowerCase().includes(term) ||
                item.doctor_name.toLowerCase().includes(term) ||
                item.paymentStatus.toLowerCase().includes(term) ||
                item.status?.toLowerCase().includes(term)
            );
        });
    }

    get paginatedAppointments(): AppointmentItem[] {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        return this.filteredAppointments.slice(startIndex, endIndex);
    }

    get totalItems(): number {
        return this.filteredAppointments.length;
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

            // Mock data from appointments page
            const mockData: AppointmentItem[] = [
                {
                    Appointment_id: 1,
                    patient_name: "John Doe",
                    doctor_name: "Dr. Richard James",
                    date: "2025-10-14",
                    time: "10:00 AM",
                    paymentStatus: "Paid",
                    report: "https://example.com/report1.pdf",
                    status: "Completed",
                },
                {
                    Appointment_id: 2,
                    patient_name: "Alice Smith",
                    doctor_name: "Dr. Mary Joseph",
                    date: "2025-10-18",
                    time: "11:30 AM",
                    paymentStatus: "Pending",
                    report: "https://example.com/report2.pdf",
                    status: "Upcoming",
                },
                {
                    Appointment_id: 3,
                    patient_name: "Robert Taylor",
                    doctor_name: "Dr. John Carter",
                    date: "2025-10-10",
                    time: "09:15 AM",
                    paymentStatus: "Paid",
                    report: "https://example.com/report3.pdf",
                    status: "Cancelled",
                },
                {
                    Appointment_id: 4,
                    patient_name: "Emma Wilson",
                    doctor_name: "Dr. Lisa Adams",
                    date: "2025-10-20",
                    time: "02:00 PM",
                    paymentStatus: "Paid",
                    report: "https://example.com/report4.pdf",
                    status: "Rescheduled",
                },
            ];

            // Simulate async delay
            await new Promise(resolve => setTimeout(resolve, 500));

            runInAction(() => {
                this.appointmentsState = DataState.data(mockData);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.appointmentsState = DataState.error(appError);
            });
        }
    }

    navigateToAppointmentDetail(id: number): void {
        // TODO: Implement navigation
        console.log("Navigate to appointment detail:", id);
    }
}