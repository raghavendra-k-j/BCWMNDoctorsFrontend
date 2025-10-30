import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

type VisitListStoreProps = {
    navigate: NavigateFunction;
}

export interface VisitItem {
    complaints: string;
    pulse: number,
    bp: number,
    weight: number,
    visit_date?: string,
    followup : string,
    risks : string
}

export class VisitListStore {
    navigate: NavigateFunction;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    appointmentsState: DataState<VisitItem[]> = DataState.init();

    private debouncedLoadAppointments: () => void;

    constructor({ navigate }: VisitListStoreProps) {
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

    get appointments(): VisitItem[] {
        return this.appointmentsState.value || [];
    }

    get filteredAppointments(): VisitItem[] {
        if (!this.appointmentsState.isLoaded) return [];
        
        const term = this.searchQuery.toLowerCase();
        return this.appointments.filter((item) => {
            return (
                item.complaints.toLowerCase().includes(term)
            );
        });
    }

    get paginatedAppointments(): VisitItem[] {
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
            const mockData: VisitItem[] = [
                {
                     followup: "Lorem",
                     risks: "Lorem",
                     complaints: "Lorem",
                     pulse: 100,
                     bp: 120,
                     weight: 50,
                     visit_date: "20-05-2025"
                 },
                {
                     followup: "Lorem",
                     risks: "Lorem",
                     complaints: "Lorem",
                     pulse: 100,
                     bp: 120,
                     weight: 50,
                     visit_date: "20-05-2025"
                 },
                {
                     followup: "Lorem",
                     risks: "Lorem",
                     complaints: "Lorem",
                     pulse: 100,
                     bp: 120,
                     weight: 50,
                     visit_date: "20-05-2025"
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