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
import { CALENDAR_MONTH_NAMES } from "./constants/config";
import { toAppError } from "@/core/error/app-error-factory";

import { DataState } from "@/ui/utils/data-state";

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

export class CalendarViewStore {
  navigate: NavigateFunction;
  currentDate: Date = new Date();
  view: ViewType = "day";
  searchQuery: string = "";

  apptStatusFilter: ApptStatus[] = [];
  apptStatusFilterValues: string[] = [];
  paymentStatusFilter: ApptPaymentStatus[] = [];
  paymentStatusFilterValues: string[] = [];
  dateRangeFilter: any = null; // Added for compatibility with UnifiedApptFilter

  doctorFilters: string[] = [];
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
      doctorFilters: observable.shallow,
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
      dynamicDayTimeSlots: computed,
      dynamicWeekTimeSlots: computed,
      hasSearchOrFilters: computed,
      isUserDoctor: computed,
      currentUserDoctorId: computed
    });

    this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
  }

  get isUserDoctor(): boolean {
    const adminUser = this.sessionStore.adminUser;
    return adminUser?.sessionRole?.type?.isDoctor ?? false;
  }

  get currentUserDoctorId(): string | null {
    if (this.isUserDoctor) {
      const adminUser = this.sessionStore.adminUser;
      // return adminUser?.id ? String(adminUser.id) : null;
      return adminUser?.staffId ? String(adminUser.staffId) : null;
    }
    return null;
  }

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

  changeDoctorFilter(doctorIds: string[] | null) {
    this.doctorFilters = doctorIds || [];
    this.loadAppts();
  }

  changeSidebarDoctorFilter(doctorId: string | null) {
    this.sidebarDoctorFilter = doctorId === "all" ? null : doctorId;
  }

  changeSidebarSearchQuery(query: string) {
    this.sidebarSearchQuery = query;
  }

  updateFiltersWithoutLoad(updates: {
    apptStatusFilterValues?: string[];
    paymentStatusFilterValues?: string[];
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
  }

  applyFilters() {
    this.loadAppts();
  }

  get filteredAppointments(): CalendarAppointment[] {
    return this.appointments.filter((apt) => {
      const matchesSearch =
        this.searchQuery === "" ||
        apt.id.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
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
        this.doctorFilters.length === 0 ||
        this.doctorFilters.includes(String(apt.doctorId));

      return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
    }).sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  get hasSearchOrFilters(): boolean {
    if (this.searchQuery) return true;
    if (this.apptStatusFilter.length > 0) return true;
    if (this.paymentStatusFilter.length > 0) return true;
    if (this.doctorFilters.length > 0 && !this.isUserDoctor) return true;
    return false;
  }

  async loadAppts() {
    try {
      runInAction(() => {
        this.apptsListState = DataState.loading();
      });

      // If user is a doctor, automatically filter by their doctor ID
      const doctorIds = this.isUserDoctor
        ? (this.currentUserDoctorId ? [this.currentUserDoctorId] : undefined)
        : (this.doctorFilters.length > 0 ? this.doctorFilters : undefined);

      const result = await queryAppointmentsForCalendar({
        pageNumber: 0,
        pageSize: 1000,
        searchQuery: this.searchQuery || undefined,
        doctorIds: doctorIds,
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

          // Merge new doctors into the existing list to prevent the filter list from shrinking when filtering by a specific doctor
          const apiDoctors = result.data!.doctors;
          const currentDoctorsMap = new Map(this.doctors.map(d => [d.id, d]));
          apiDoctors.forEach(d => currentDoctorsMap.set(d.id, d));
          this.doctors = Array.from(currentDoctorsMap.values());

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

  getStatusColor(status: string): string {
    const statusEnum = ApptStatus.fromValue(status);
    if (!statusEnum) return "status-default";

    const statusMap: Record<string, string> = {
      CONFIRMED: "status-confirmed",
      TENTATIVE: "status-tentative",
      COMPLETED: "status-completed",
      CANCELLED: "status-cancelled",
      DRAFT: "status-draft"
    };
    return statusMap[statusEnum.value] || "status-default";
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
    if (this.view === "day") {
      return this.currentDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
    } else if (this.view === "week") {
      const weekDays = this.getWeekDays();
      const start = weekDays[0];
      const end = weekDays[6];

      const startMonth = start.toLocaleDateString("en-US", { month: "short" });
      const endMonth = end.toLocaleDateString("en-US", { month: "short" });

      if (start.getFullYear() !== end.getFullYear()) {
        return `${startMonth} ${start.getDate()}, ${start.getFullYear()} - ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
      }

      if (start.getMonth() !== end.getMonth()) {
        return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
      }

      return `${startMonth} ${start.getDate()} - ${end.getDate()}, ${end.getFullYear()}`;
    } else {
      return `${CALENDAR_MONTH_NAMES[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }
  }
  /**
   * Calculates dynamic time slots for day view based on appointments for that day.
   */
  get dynamicDayTimeSlots(): string[] {
    const dayAppts = this.getAppointmentsForDate(this.currentDate);
    return this._calculateDynamicSlots(dayAppts);
  }

  /**
   * Calculates dynamic time slots for week view based on all appointments in the current week.
   */
  get dynamicWeekTimeSlots(): string[] {
    const weekDays = this.getWeekDays();
    const weekAppts = this.filteredAppointments.filter((apt) =>
      weekDays.some((d) => d.toDateString() === apt.date.toDateString())
    );
    return this._calculateDynamicSlots(weekAppts);
  }

  /**
   * Helper to calculate dynamic time slots from a list of appointments.
   * If no appointments, returns a default range.
   */
  private _calculateDynamicSlots(appts: CalendarAppointment[]): string[] {
    if (appts.length === 0) {
      // Default range if no appointments: 9 AM to 6 PM
      return [
        "9:00 AM",
        "10:00 AM",
        "11:00 AM",
        "12:00 PM",
        "1:00 PM",
        "2:00 PM",
        "3:00 PM",
        "4:00 PM",
        "5:00 PM",
        "6:00 PM"
      ];
    }

    let minHour = 24;
    let maxHour = 0;

    appts.forEach((apt) => {
      const startHour = apt.date.getHours();
      if (startHour < minHour) minHour = startHour;
      if (startHour > maxHour) maxHour = startHour;
    });

    const slots: string[] = [];
    for (let h = minHour; h <= maxHour; h++) {
      const period = h >= 12 ? "PM" : "AM";
      const displayHour = h % 12 === 0 ? 12 : h % 12;
      slots.push(`${displayHour}:00 ${period}`);
    }
    return slots;
  }
}
