import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

export interface PatientProfileItem {
  registrationNumber: number;
  name: string;
  age: number;
  husbandName: string;
  phone: number;
  address: string;
  lmp: Date;
  edd: Date;
  scanEdd: Date;
  gestationalAge: number;
  bloodGroup: string;
  menstrualCycle: string;
  gravida: string;
  para: string;
  allergies: string;
  risks: string;
  comments: string;
}



type PatientProfileListStoreProps = {
  navigate: NavigateFunction;
};

export class PatientProfileListStore {
  navigate: NavigateFunction;
  searchQuery: string = "";
  currentPage: number = 1;
  pageSize: number = 10;
  appointmentsState: DataState<PatientProfileItem[]> = DataState.init();
  

  private debouncedLoadAppointments: () => void;
    static Provider: any;
    patientDetails: any;

  constructor({ navigate }: PatientProfileListStoreProps) {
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

    this.debouncedLoadAppointments = debounce({
      callback: () => this.loadAppointments(),
    });

    this.loadAppointments();
  }

  get appointments(): PatientProfileItem[] {
    return this.appointmentsState.value || [];
  }

  get filteredAppointments(): PatientProfileItem[] {
    if (!this.appointmentsState.isLoaded) return [];
    const term = this.searchQuery.toLowerCase();
    return this.appointments.filter((item) =>
      item.name.toLowerCase().includes(term)
    );
  }

  get paginatedAppointments(): PatientProfileItem[] {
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

      // Mock data
      const mockData: PatientProfileItem[] = [
        {
          registrationNumber: 101,
          name: "Sita Devi",
          age: 28,
          husbandName: "Ramesh",
          phone: 8888888888,
          address: "Maharashtra",
          lmp: new Date(),
          edd: new Date(),
          scanEdd: new Date(),
          gestationalAge: 20,
          bloodGroup: "A+",
          menstrualCycle: "Regular",
          gravida: "2",
          para: "1",
          allergies: "None",
          risks: "Low risk",
          comments: "Stable condition",
        },
        {
          registrationNumber: 102,
          name: "Radha Kumari",
          age: 25,
          husbandName: "Mahesh",
          phone: 7777777777,
          address: "Karnataka",
          lmp: new Date(),
          edd: new Date(),
          scanEdd: new Date(),
          gestationalAge: 22,
          bloodGroup: "B+",
          menstrualCycle: "Regular",
          gravida: "1",
          para: "0",
          allergies: "Penicillin",
          risks: "Medium risk",
          comments: "Requires close observation",
        },
      ];

      await new Promise((resolve) => setTimeout(resolve, 500));

      runInAction(() => {
        this.appointmentsState = DataState.data(mockData);
      });
    } catch (error) {
      const appError = toAppError(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }

  navigateToAppointmentDetail(id: number): void {
    console.log("Navigate to appointment detail:", id);
  }
}
