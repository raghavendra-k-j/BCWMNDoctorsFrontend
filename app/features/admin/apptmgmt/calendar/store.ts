import {
  action,
  computed,
  makeObservable,
  observable,
  runInAction
} from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router-dom";
import type { SessionStore } from "@/features/session/store";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { queryAppointmentsForCalendar } from "./api/service";
import type { CalendarAppointment, CalendarDoctor } from "./api/model";
import { CALENDAR_COLORS } from "./constants/colors";
import { toAppError } from "@/core/error/app-error-factory";

import { DataState } from "@/ui/utils/data-state";

//region Types
export type ViewType = "day" | "week" | "month";

function debounce({
  callback,
  delay = 300
}: {
  callback: () => void;
  delay?: number;
}) {
  let timeoutId: NodeJS.Timeout;
  return () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(callback, delay);
  };
}
//endregion

//region Context and Hooks
export const CalendarViewContext = createContext<CalendarViewStore | null>(
  null
);

export function useCalendarViewStore() {
  const context = useContext(CalendarViewContext);
  if (!context) {
    throw new Error(
      "useCalendarViewStore must be used within a CalendarViewContext.Provider"
    );
  }
  return context;
}
//endregion

//region Store
export class CalendarViewStore {
  navigate: NavigateFunction;
  currentDate: Date = new Date();
  view: ViewType = "month";
  searchQuery: string = "";

  apptStatusFilter: ApptStatus[] = [];
  apptStatusFilterValues: string[] = [];
  paymentStatusFilter: ApptPaymentStatus[] = [];
  paymentStatusFilterValues: string[] = [];
  dateRangeFilter: any = null; // Added for compatibility with UnifiedApptFilter

  doctorFilter: string | null = null;
  sidebarDoctorFilter: string | null = null;
  sidebarSearchQuery: string = "";
  sessionStore: SessionStore;
  private debounceLoadAppts: () => void;
  appointments: CalendarAppointment[] = [];
  doctors: CalendarDoctor[] = [];
  apptsListState: DataState<CalendarAppointment[]> = DataState.init();

  constructor(navigate: NavigateFunction, sessionStore: SessionStore) {
    this.navigate = navigate;
    this.sessionStore = sessionStore;

    makeObservable(this, {
      currentDate: observable,
      view: observable,
      changeView: action,
      setCurrentDate: action,
      setToday: action,
      navigateCalendar: action,
      searchQuery: observable,
      apptStatusFilter: observable.shallow,
      apptStatusFilterValues: observable.shallow,
      paymentStatusFilter: observable.shallow,
      paymentStatusFilterValues: observable.shallow,
      dateRangeFilter: observable.ref,
      doctorFilter: observable.ref,
      sidebarDoctorFilter: observable.ref,
      sidebarSearchQuery: observable,
      changeSearchQuery: action,
      changeApptStatusFilter: action,
      changePaymentStatusFilter: action,
      changeDoctorFilter: action,
      changeSidebarDoctorFilter: action,
      changeSidebarSearchQuery: action,
      updateFiltersWithoutLoad: action,
      applyFilters: action,
      appointments: observable.shallow,
      doctors: observable.shallow,
      apptsListState: observable.ref,
      filteredAppointments: computed,
      hasSearchOrFilters: computed,
      isUserDoctor: computed,
      currentUserDoctorId: computed
    });

    this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
  }

  //region User Session Management
  get isUserDoctor(): boolean {
    const adminUser = this.sessionStore.adminUser;
    return adminUser?.sessionRole?.type?.isDoctor ?? false;
  }

  get currentUserDoctorId(): string | null {
    if (this.isUserDoctor) {
      const adminUser = this.sessionStore.adminUser;
      return adminUser?.id ? String(adminUser.id) : null;
    }
    return null;
  }
  //endregion

  //region Calendar Actions
  changeView(view: ViewType) {
    this.view = view;
  }

  setCurrentDate(date: Date) {
    this.currentDate = date;
  }

  setToday() {
    this.currentDate = new Date();
  }

  navigateCalendar(direction: number): void {
    if (this.view === "day") {
      const newDate = new Date(this.currentDate);
      newDate.setDate(this.currentDate.getDate() + direction);
      this.currentDate = newDate;
    } else if (this.view === "week") {
      const newDate = new Date(this.currentDate);
      newDate.setDate(this.currentDate.getDate() + direction * 7);
      this.currentDate = newDate;
    } else {
      this.currentDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() + direction,
        1
      );
    }
  }

  navigateToAppointmentDetails(apptId: string): void {
    this.navigate(`/admin/appointments/${apptId}`);
  }
  //endregion

  //region Filter Actions
  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.debounceLoadAppts();
  }

  changeApptStatusFilter(statusValues: string[]) {
    this.apptStatusFilterValues = statusValues;
    this.apptStatusFilter = statusValues.map((v) =>
      ApptStatus.requireFromValue(v)
    );
    this.loadAppts();
  }

  changePaymentStatusFilter(statusValues: string[]) {
    this.paymentStatusFilterValues = statusValues;
    this.paymentStatusFilter = statusValues.map((v) =>
      ApptPaymentStatus.requireFromValue(v)
    );
    this.loadAppts();
  }

  changeDoctorFilter(doctorId: string | null) {
    this.doctorFilter = doctorId === "all" ? null : doctorId;
    this.loadAppts();
  }

  changeSidebarDoctorFilter(doctorId: string | null) {
    this.sidebarDoctorFilter = doctorId === "all" ? null : doctorId;
  }

  changeSidebarSearchQuery(query: string) {
    this.sidebarSearchQuery = query;
  }

  // Support for UnifiedApptFilter
  updateFiltersWithoutLoad(updates: {
    apptStatusFilterValues?: string[];
    paymentStatusFilterValues?: string[];
    dateRangeFilter?: any; // Placeholder for now
  }) {
    if (updates.apptStatusFilterValues) {
      this.apptStatusFilterValues = updates.apptStatusFilterValues;
      this.apptStatusFilter = updates.apptStatusFilterValues.map((v) =>
        ApptStatus.requireFromValue(v)
      );
    }
    if (updates.paymentStatusFilterValues) {
      this.paymentStatusFilterValues = updates.paymentStatusFilterValues;
      this.paymentStatusFilter = updates.paymentStatusFilterValues.map((v) =>
        ApptPaymentStatus.requireFromValue(v)
      );
    }
    // Date range filter is not yet supported in calendar view logic, but we accept it to satisfy interface
  }

  applyFilters() {
    this.loadAppts();
  }
  //endregion

  //region Computed
  get filteredAppointments(): CalendarAppointment[] {
    return this.appointments.filter((apt) => {
      const matchesSearch =
        this.searchQuery === "" ||
        apt.code.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        apt.patientName
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase()) ||
        apt.doctorName.toLowerCase().includes(this.searchQuery.toLowerCase());

      const matchesStatus =
        this.apptStatusFilter.length === 0 ||
        this.apptStatusFilter.some((status) => status.value === apt.status);

      const matchesPayment =
        this.paymentStatusFilter.length === 0 ||
        this.paymentStatusFilter.some(
          (status) => status.value === apt.paymentStatus
        );

      const matchesDoctor =
        !this.doctorFilter ||
        String(apt.doctorId) === String(this.doctorFilter);

      return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
    }).sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  get hasSearchOrFilters(): boolean {
    if (this.searchQuery) return true;
    if (this.apptStatusFilter.length > 0) return true;
    if (this.paymentStatusFilter.length > 0) return true;
    if (this.doctorFilter && !this.isUserDoctor) return true;
    return false;
  }
  //endregion

  //region Load Appointments - Updated to use service
  async loadAppts() {
    try {
      runInAction(() => {
        this.apptsListState = DataState.loading();
      });

      // If user is a doctor, automatically filter by their doctor ID
      const doctorId = this.isUserDoctor ? this.currentUserDoctorId : this.doctorFilter;

    

      const result = await queryAppointmentsForCalendar({
        pageNumber: 0,
        pageSize: 1000,
        searchQuery: this.searchQuery || undefined,
        doctorId: doctorId ? Number(doctorId) : undefined,
        statuses: this.apptStatusFilterValues.length > 0 ? this.apptStatusFilterValues : undefined,
        paymentStatuses: this.paymentStatusFilterValues.length > 0 ? this.paymentStatusFilterValues : undefined,
      });

      if (result.error) {
        runInAction(() => {
          this.apptsListState = DataState.error(result.error!);
        });
        return;
      }

      if (result.data) {
        runInAction(() => {
          this.appointments = result.data!.appointments;
          this.doctors = result.data!.doctors;
          this.apptsListState = DataState.data(result.data!.appointments);
        });
      }
    } catch (error) {
      const appError = toAppError(error);
      runInAction(() => {
        this.apptsListState = DataState.error(appError);
      });
    }
  }
  //endregion

  //region Helper Methods
  getStatusColor(status: string): string {
    const statusEnum = ApptStatus.fromValue(status);
    if (!statusEnum) return CALENDAR_COLORS.status.DEFAULT.main;

    const colors: Record<string, { main: string; dot: string; badge: string }> =
      {
        CONFIRMED: CALENDAR_COLORS.status.CONFIRMED,
        TENTATIVE: CALENDAR_COLORS.status.TENTATIVE,
        COMPLETED: CALENDAR_COLORS.status.COMPLETED,
        CANCELLED: CALENDAR_COLORS.status.CANCELLED,
        DRAFT: CALENDAR_COLORS.status.DRAFT
      };
    return (colors[statusEnum.value] || CALENDAR_COLORS.status.DEFAULT).main;
  }

  getDaysInMonth(): { daysInMonth: number; startingDayOfWeek: number } {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  }

  getWeekDays(): Date[] {
    const day = this.currentDate.getDay();
    const startOfWeek = new Date(this.currentDate);
    startOfWeek.setDate(this.currentDate.getDate() - day);

    const weekDays: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const weekDay = new Date(startOfWeek);
      weekDay.setDate(startOfWeek.getDate() + i);
      weekDays.push(weekDay);
    }
    return weekDays;
  }

  getAppointmentsForDate(date: Date): CalendarAppointment[] {
    return this.filteredAppointments.filter(
      (apt) =>
        apt.date.getDate() === date.getDate() &&
        apt.date.getMonth() === date.getMonth() &&
        apt.date.getFullYear() === date.getFullYear()
    );
  }

  getAppointmentsForTimeSlot(
    date: Date,
    timeSlot: string
  ): CalendarAppointment[] {
    const [slotTime, slotPeriod] = timeSlot.split(" ");
    let slotHour = parseInt(slotTime.split(":")[0]);
    if (slotPeriod === "PM" && slotHour !== 12) slotHour += 12;
    if (slotPeriod === "AM" && slotHour === 12) slotHour = 0;

    return this.filteredAppointments.filter((apt) => {
      const aptDate = apt.date;
      return (
        aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear() &&
        aptDate.getHours() === slotHour
      );
    });
  }

  getDateRangeText(): string {
    const monthNames: string[] = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ];

    if (this.view === "day") {
      // Remove 'weekday' from options to hide day name
      return this.currentDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
    } else if (this.view === "week") {
      const weekDays = this.getWeekDays();
      const start = weekDays[0];
      const end = weekDays[6];
      return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
    } else {
      return `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }
  }
  //endregion
}
//endregion
