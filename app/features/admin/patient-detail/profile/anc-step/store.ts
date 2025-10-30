import { makeAutoObservable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { AppError } from "@/core/error/app-error";

export type PatientProfileItem = {
  id: string;
  visit_date: string;
  weight: string;
  bp: string;
  pulse: string;
  complaints: string;
  risks: string;
  followup: string;
};

export class PatientProfileListStore {
  appointments: PatientProfileItem[] = [];
  appointmentsState = {
    isInit: true,
    isLoading: false,
    isError: false,
    isLoaded: false,
    error: null as AppError | null,
  };

  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  searchQuery = "";
  navigate: NavigateFunction;

  constructor({ navigate }: { navigate: NavigateFunction }) {
    makeAutoObservable(this);
    this.navigate = navigate;
  }

  get paginatedAppointments() {
    return this.appointments;
  }

  async loadAppointments() {
    this.appointmentsState.isLoading = true;
    this.appointmentsState.isError = false;

    try {
      const response = await new Promise<PatientProfileItem[]>((resolve) =>
        setTimeout(
          () =>
            resolve([
              {
                id: "1",
                visit_date: "2025-10-26",
                weight: "65kg",
                bp: "120/80",
                pulse: "78",
                complaints: "Fatigue",
                risks: "None",
                followup: "2025-11-02",
              },
              {
                id: "2",
                visit_date: "2025-10-25",
                weight: "68kg",
                bp: "115/75",
                pulse: "80",
                complaints: "Nausea",
                risks: "Low BP",
                followup: "2025-11-03",
              },
            ]),
          800
        )
      );

      runInAction(() => {
        this.appointments = response;
        this.totalItems = response.length;
        this.appointmentsState.isLoaded = true;
        this.appointmentsState.isInit = false;
        this.appointmentsState.isLoading = false;
      });
    } catch (error: any) {
      runInAction(() => {
        this.appointmentsState.isError = true;
        this.appointmentsState.error = AppError.fromAny(error);
        this.appointmentsState.isLoading = false;
      });
    }
  }

  changePage(page: number) {
    this.currentPage = page;
    this.loadAppointments();
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.loadAppointments();
  }
}
