import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DataState } from "@/ui/utils/data-state";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import { PatientAppointmentDetailsRoute,PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

export class AppointmentStore {
  appointments: ApptListItem[] = [];
  filteredAppointments: ApptListItem[] = [];

  searchText = "";
  statusFilter: string[] = [];
  paymentFilter: string[] = [];
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  appointmentsState = DataState.init();
  navigate!: (path: string) => void;

  constructor() {
    makeAutoObservable(this);
  }

  setNavigator(navigateFn: (path: string) => void) {
    this.navigate = navigateFn;
  }

  navigateToAppointmentDetails(apptId: string) {
    if (!this.navigate) return;
    this.navigate(
      replaceRouteParams(PatientAppointmentDetailsRoute, { apptId })
    );
  }
  navigateToPatientUploadReportsRoute(id: string) {
    if (!this.navigate) return;
    this.navigate(
      replaceRouteParams(PatientUploadReportsRoute, { id })
    );
  }

  async loadAppointments(patientId: string) {
    runInAction(() => {
      this.appointmentsState = DataState.loading();
    });

    try {
      const res = await getAppointmentById(patientId);

      runInAction(() => {
        if (res.isData()) {
          const appointments = res.getData();
          this.appointments = appointments;
          this.filteredAppointments = appointments;
          this.currentPage = 1;
          this.appointmentsState = DataState.data(appointments);
        } else {
          this.appointmentsState = DataState.error(res.getError());
        }
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }

  applyFilters() {
    const filtered = this.appointments.filter((a) => {
      const apptDate = a.slotStartsAt;

      const searchMatch =
        !this.searchText ||
        a.doctorFirstName.toLowerCase().includes(this.searchText.toLowerCase()) ||
        a.doctorLastName.toLowerCase().includes(this.searchText.toLowerCase());

      const statusMatch =
        this.statusFilter.length === 0 ||
        this.statusFilter.includes(a.status.value);

      const paymentMatch =
        this.paymentFilter.length === 0 ||
        this.paymentFilter.includes(a.paymentStatus.value);

      let dateMatch = true;
      if (this.fromDate) dateMatch = dateMatch && apptDate >= this.fromDate;
      if (this.toDate) {
        const end = new Date(this.toDate);
        end.setHours(23, 59, 59, 999);
        dateMatch = dateMatch && apptDate <= end;
      }

      return searchMatch && statusMatch && paymentMatch && dateMatch;
    });

    runInAction(() => {
      this.filteredAppointments = filtered;
      this.currentPage = 1;
    });
  }

  clearFilters() {
    runInAction(() => {
      this.searchText = "";
      this.statusFilter = [];
      this.paymentFilter = [];
      this.fromDate = null;
      this.toDate = null;
    });

    this.applyFilters();
  }

  setFromDate(date: Date | null) {
    this.fromDate = date;
  }

  setToDate(date: Date | null) {
    this.toDate = date;
  }

  get currentAppointments() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    return this.filteredAppointments.slice(start, start + this.entriesPerPage);
  }
}
