// import { action, computed, makeObservable, observable, runInAction } from "mobx";
// import { createContext, useContext } from "react";
// import type { NavigateFunction } from "react-router-dom";
// import type { SessionStore } from "@/features/session/store";
// import { ApptStatus } from "@/domain/appt/models/appt-status";
// import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

// //region Types
// export interface Appointment {
//   id: string;
//   code: string;
//   date: Date;
//   startTime: string;
//   endTime: string;
//   patientName: string;
//   doctorName: string;
//   doctorId: string;
//   status: string;
//   paymentStatus: string;
//   uid: string;
// }

// export interface Doctor {
//   id: string;
//   name: string;
// }

// interface ApiAppointment {
//   apptId: string;
//   apptCode: string;
//   slotStartsAt: string;
//   slotEndsAt: string;
//   patientName: string;
//   doctorFirstName: string;
//   doctorLastName: string;
//   doctorId: string;
//   status: string;
//   paymentStatus: string;
//   apptUid: string;
// }

// interface ApiResponse {
//   content: ApiAppointment[];
// }

// export type ViewType = 'day' | 'week' | 'month';

// export class DataState<T> {
//   private constructor(
//     public readonly status: 'init' | 'loading' | 'data' | 'error',
//     public readonly value?: T,
//     public readonly error?: Error
//   ) {}

//   static init<T>(): DataState<T> {
//     return new DataState<T>('init');
//   }

//   static loading<T>(): DataState<T> {
//     return new DataState<T>('loading');
//   }

//   static data<T>(value: T): DataState<T> {
//     return new DataState<T>('data', value);
//   }

//   static error<T>(error: Error): DataState<T> {
//     return new DataState<T>('error', undefined, error);
//   }

//   get isInit(): boolean {
//     return this.status === 'init';
//   }

//   get isLoading(): boolean {
//     return this.status === 'loading';
//   }

//   get isData(): boolean {
//     return this.status === 'data';
//   }

//   get isError(): boolean {
//     return this.status === 'error';
//   }
// }

// function debounce({ callback, delay = 300 }: { callback: () => void; delay?: number }) {
//   let timeoutId: NodeJS.Timeout;
//   return () => {
//     clearTimeout(timeoutId);
//     timeoutId = setTimeout(callback, delay);
//   };
// }
// //endregion

// //region Context and Hooks
// export const CalendarViewContext = createContext<CalendarViewStore | null>(null);

// export function useCalendarViewStore() {
//   const context = useContext(CalendarViewContext);
//   if (!context) {
//     throw new Error("useCalendarViewStore must be used within a CalendarViewContext.Provider");
//   }
//   return context;
// }
// //endregion

// //region Store
// export class CalendarViewStore {
//   navigate: NavigateFunction;
//   currentDate: Date = new Date();
//   view: ViewType = 'month';
//   searchQuery: string = "";
  
//   // Updated to match AllApptsListStore pattern
//   apptStatusFilter: ApptStatus[] = [];
//   apptStatusFilterValues: string[] = [];
//   paymentStatusFilter: ApptPaymentStatus[] = [];
//   paymentStatusFilterValues: string[] = [];
  
//   doctorFilter: string | null = null;
//   sessionStore: SessionStore;
//   private debounceLoadAppts: () => void;
//   appointments: Appointment[] = [];
//   doctors: Doctor[] = [];
//   apptsListState: DataState<Appointment[]> = DataState.init();

//   constructor(navigate: NavigateFunction, sessionStore: SessionStore) {
//     this.navigate = navigate;
//     this.sessionStore = sessionStore;
    
//     makeObservable(this, {
//       currentDate: observable,
//       view: observable,
//       changeView: action,
//       setCurrentDate: action,
//       setToday: action,
//       navigateCalendar: action,
//       searchQuery: observable,
//       apptStatusFilter: observable.shallow,
//       apptStatusFilterValues: observable.shallow,
//       paymentStatusFilter: observable.shallow,
//       paymentStatusFilterValues: observable.shallow,
//       doctorFilter: observable.ref,
//       changeSearchQuery: action,
//       changeApptStatusFilter: action,
//       changePaymentStatusFilter: action,
//       changeDoctorFilter: action,
//       appointments: observable.shallow,
//       doctors: observable.shallow,
//       apptsListState: observable.ref,
//       filteredAppointments: computed,
//       hasSearchOrFilters: computed,
//       isUserDoctor: computed,
//       currentUserDoctorId: computed,
//     });

//     this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
//   }

//   //region User Session Management
//   get isUserDoctor(): boolean {
//     const adminUser = this.sessionStore.adminUser;
//     return adminUser?.sessionRole?.type?.isDoctor ?? false;
//   }

//   get currentUserDoctorId(): string | null {
//     if (this.isUserDoctor) {
//       const adminUser = this.sessionStore.adminUser;
//       return adminUser?.sessionRole?.role?.roleId || null;
//     }
//     return null;
//   }
//   //endregion

//   //region Calendar Actions
//   changeView(view: ViewType) {
//     this.view = view;
//   }

//   setCurrentDate(date: Date) {
//     this.currentDate = date;
//   }

//   setToday() {
//     this.currentDate = new Date();
//   }

//   navigateCalendar(direction: number): void {
//     if (this.view === 'day') {
//       const newDate = new Date(this.currentDate);
//       newDate.setDate(this.currentDate.getDate() + direction);
//       this.currentDate = newDate;
//     } else if (this.view === 'week') {
//       const newDate = new Date(this.currentDate);
//       newDate.setDate(this.currentDate.getDate() + (direction * 7));
//       this.currentDate = newDate;
//     } else {
//       this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + direction, 1);
//     }
//   }

//   navigateToAppointmentDetails(apptId: string): void {
//     this.navigate(`/admin/appointments/${apptId}`);
//   }
//   //endregion

//   //region Filter Actions - Updated to match AllApptsListStore
//   changeSearchQuery(query: string) {
//     this.searchQuery = query;
//     this.debounceLoadAppts();
//   }

//   changeApptStatusFilter(statusValues: string[]) {
//     this.apptStatusFilterValues = statusValues;
//     this.apptStatusFilter = statusValues.map(v => ApptStatus.requireFromValue(v));
//     this.loadAppts();
//   }

//   changePaymentStatusFilter(statusValues: string[]) {
//     this.paymentStatusFilterValues = statusValues;
//     this.paymentStatusFilter = statusValues.map(v => ApptPaymentStatus.requireFromValue(v));
//     this.loadAppts();
//   }

//   changeDoctorFilter(doctorId: string | null) {
//     this.doctorFilter = doctorId === 'all' ? null : doctorId;
//     this.loadAppts();
//   }
//   //endregion

//   //region Computed
//   get filteredAppointments(): Appointment[] {
//     return this.appointments.filter(apt => {
//       const matchesSearch = this.searchQuery === '' || 
//         apt.code.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
//         apt.patientName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
//         apt.doctorName.toLowerCase().includes(this.searchQuery.toLowerCase());
      
//       // Updated to use the new filter arrays properly
//       const matchesStatus = this.apptStatusFilter.length === 0 || 
//         this.apptStatusFilter.some(status => status.value === apt.status);
      
//       const matchesPayment = this.paymentStatusFilter.length === 0 || 
//         this.paymentStatusFilter.some(status => status.value === apt.paymentStatus);
      
//       const matchesDoctor = !this.doctorFilter || String(apt.doctorId) === String(this.doctorFilter);
      
//       return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
//     });
//   }

//   get hasSearchOrFilters(): boolean {
//     if (this.searchQuery) return true;
//     if (this.apptStatusFilter.length > 0) return true;
//     if (this.paymentStatusFilter.length > 0) return true;
//     if (this.doctorFilter && !this.isUserDoctor) return true;
//     return false;
//   }
//   //endregion

//   //region Load Appointments
//   async loadAppts() {
//     try {
//       runInAction(() => {
//         this.apptsListState = DataState.loading();
//       });

//       const response = await fetch('http://45.194.46.34:20040/dev/api/v2/appointments/query', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           pageNumber: 0,
//           pageSize: 1000
//         })
//       });

//       if (!response.ok) {
//         throw new Error('Failed to fetch appointments');
//       }

//       const data: ApiResponse = await response.json();
      
//       const transformedAppointments: Appointment[] = data.content.map((apt: ApiAppointment) => {
//         const startDate = new Date(apt.slotStartsAt);
//         const endDate = new Date(apt.slotEndsAt);
        
//         return {
//           id: apt.apptId,
//           code: apt.apptCode,
//           date: startDate,
//           startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
//           endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
//           patientName: apt.patientName,
//           doctorName: `Dr. ${apt.doctorFirstName} ${apt.doctorLastName}`,
//           doctorId: String(apt.doctorId),
//           status: apt.status,
//           paymentStatus: apt.paymentStatus,
//           uid: apt.apptUid
//         };
//       });

//       const uniqueDoctors: Doctor[] = Array.from(
//         new Map(
//           transformedAppointments.map(apt => [apt.doctorId, apt.doctorName])
//         ).entries()
//       ).map(([id, name]) => ({ id, name }));

//       runInAction(() => {
//         this.appointments = transformedAppointments;
//         this.doctors = uniqueDoctors;
//         this.apptsListState = DataState.data(transformedAppointments);
//       });
//     } catch (error) {
//       const appError = error instanceof Error ? error : new Error('An unknown error occurred');
//       runInAction(() => {
//         this.apptsListState = DataState.error(appError);
//       });
//     }
//   }
//   //endregion

//   //region Helper Methods
//   getStatusColor(status: string): string {
//     const statusEnum = ApptStatus.fromValue(status);
//     if (!statusEnum) return 'bg-gray-600 border-gray-500 text-gray-100';
    
//     const colors: Record<string, string> = {
//       'CONFIRMED': 'bg-blue-600 border-blue-500 text-blue-100',
//       'SCHEDULED': 'bg-purple-600 border-purple-500 text-purple-100',
//       'COMPLETED': 'bg-green-600 border-green-500 text-green-100',
//       'CANCELLED': 'bg-red-600 border-red-500 text-red-100',
//       'DRAFT': 'bg-yellow-600 border-yellow-500 text-yellow-100'
//     };
//     return colors[statusEnum.value] || 'bg-gray-600 border-gray-500 text-gray-100';
//   }

//   getDaysInMonth(): { daysInMonth: number; startingDayOfWeek: number } {
//     const year = this.currentDate.getFullYear();
//     const month = this.currentDate.getMonth();
//     const firstDay = new Date(year, month, 1);
//     const lastDay = new Date(year, month + 1, 0);
//     const daysInMonth = lastDay.getDate();
//     const startingDayOfWeek = firstDay.getDay();
    
//     return { daysInMonth, startingDayOfWeek };
//   }

//   getWeekDays(): Date[] {
//     const day = this.currentDate.getDay();
//     const startOfWeek = new Date(this.currentDate);
//     startOfWeek.setDate(this.currentDate.getDate() - day);
    
//     const weekDays: Date[] = [];
//     for (let i = 0; i < 7; i++) {
//       const weekDay = new Date(startOfWeek);
//       weekDay.setDate(startOfWeek.getDate() + i);
//       weekDays.push(weekDay);
//     }
//     return weekDays;
//   }

//   getAppointmentsForDate(date: Date): Appointment[] {
//     return this.filteredAppointments.filter(apt => 
//       apt.date.getDate() === date.getDate() &&
//       apt.date.getMonth() === date.getMonth() &&
//       apt.date.getFullYear() === date.getFullYear()
//     );
//   }

//   getAppointmentsForTimeSlot(date: Date, timeSlot: string): Appointment[] {
//     return this.filteredAppointments.filter(apt => {
//       const aptDate = apt.date;
//       return aptDate.getDate() === date.getDate() &&
//         aptDate.getMonth() === date.getMonth() &&
//         aptDate.getFullYear() === date.getFullYear() &&
//         apt.startTime.startsWith(timeSlot.split(':')[0]);
//     });
//   }

//   getDateRangeText(): string {
//     const monthNames: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
//     if (this.view === 'day') {
//       return this.currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
//     } else if (this.view === 'week') {
//       const weekDays = this.getWeekDays();
//       const start = weekDays[0];
//       const end = weekDays[6];
//       return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
//     } else {
//       return `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
//     }
//   }
//   //endregion
// }
// //endregion
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router-dom";
import type { SessionStore } from "@/features/session/store";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

//region Types
export interface Appointment {
  id: string;
  code: string;
  date: Date;
  startTime: string;
  endTime: string;
  patientName: string;
  doctorName: string;
  doctorId: string;
  status: string;
  paymentStatus: string;
  uid: string;
}

export interface Doctor {
  id: string;
  name: string;
}

interface ApiAppointment {
  apptId: string;
  apptCode: string;
  slotStartsAt: string;
  slotEndsAt: string;
  patientName: string;
  doctorFirstName: string;
  doctorLastName: string;
  doctorId: string;
  status: string;
  paymentStatus: string;
  apptUid: string;
}

interface ApiResponse {
  content: ApiAppointment[];
}

export type ViewType = 'day' | 'week' | 'month';

export class DataState<T> {
  private constructor(
    public readonly status: 'init' | 'loading' | 'data' | 'error',
    public readonly value?: T,
    public readonly error?: Error
  ) {}

  static init<T>(): DataState<T> {
    return new DataState<T>('init');
  }

  static loading<T>(): DataState<T> {
    return new DataState<T>('loading');
  }

  static data<T>(value: T): DataState<T> {
    return new DataState<T>('data', value);
  }

  static error<T>(error: Error): DataState<T> {
    return new DataState<T>('error', undefined, error);
  }

  get isInit(): boolean {
    return this.status === 'init';
  }

  get isLoading(): boolean {
    return this.status === 'loading';
  }

  get isData(): boolean {
    return this.status === 'data';
  }

  get isError(): boolean {
    return this.status === 'error';
  }
}

function debounce({ callback, delay = 300 }: { callback: () => void; delay?: number }) {
  let timeoutId: NodeJS.Timeout;
  return () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(callback, delay);
  };
}
//endregion

//region Context and Hooks
export const CalendarViewContext = createContext<CalendarViewStore | null>(null);

export function useCalendarViewStore() {
  const context = useContext(CalendarViewContext);
  if (!context) {
    throw new Error("useCalendarViewStore must be used within a CalendarViewContext.Provider");
  }
  return context;
}
//endregion

//region Store
export class CalendarViewStore {
  navigate: NavigateFunction;
  currentDate: Date = new Date();
  view: ViewType = 'month';
  searchQuery: string = "";
  
  // Updated to match AllApptsListStore pattern
  apptStatusFilter: ApptStatus[] = [];
  apptStatusFilterValues: string[] = [];
  paymentStatusFilter: ApptPaymentStatus[] = [];
  paymentStatusFilterValues: string[] = [];
  
  doctorFilter: string | null = null;
  sessionStore: SessionStore;
  private debounceLoadAppts: () => void;
  appointments: Appointment[] = [];
  doctors: Doctor[] = [];
  apptsListState: DataState<Appointment[]> = DataState.init();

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
      doctorFilter: observable.ref,
      changeSearchQuery: action,
      changeApptStatusFilter: action,
      changePaymentStatusFilter: action,
      changeDoctorFilter: action,
      appointments: observable.shallow,
      doctors: observable.shallow,
      apptsListState: observable.ref,
      filteredAppointments: computed,
      hasSearchOrFilters: computed,
      isUserDoctor: computed,
      currentUserDoctorId: computed,
    });

    this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });

    // CRITICAL: Auto-set doctor filter for doctors
    // This ensures each doctor only sees their own appointments
    if (this.isUserDoctor && this.currentUserDoctorId) {
      runInAction(() => {
        this.doctorFilter = this.currentUserDoctorId;
      });
      console.log('Doctor logged in. Auto-filtering to doctorId:', this.currentUserDoctorId);
    }
  }

  //region User Session Management
  get isUserDoctor(): boolean {
    const adminUser = this.sessionStore.adminUser;
    return adminUser?.sessionRole?.type?.isDoctor ?? false;
  }

  get currentUserDoctorId(): string | null {
    if (this.isUserDoctor) {
      const adminUser = this.sessionStore.adminUser;
      // The roleId should match the doctorId in appointments
      return adminUser?.sessionRole?.role?.roleId || null;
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
    if (this.view === 'day') {
      const newDate = new Date(this.currentDate);
      newDate.setDate(this.currentDate.getDate() + direction);
      this.currentDate = newDate;
    } else if (this.view === 'week') {
      const newDate = new Date(this.currentDate);
      newDate.setDate(this.currentDate.getDate() + (direction * 7));
      this.currentDate = newDate;
    } else {
      this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + direction, 1);
    }
  }

  navigateToAppointmentDetails(apptId: string): void {
    this.navigate(`/admin/appointments/${apptId}`);
  }
  //endregion

  //region Filter Actions - Updated to match AllApptsListStore
  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.debounceLoadAppts();
  }

  changeApptStatusFilter(statusValues: string[]) {
    this.apptStatusFilterValues = statusValues;
    this.apptStatusFilter = statusValues.map(v => ApptStatus.requireFromValue(v));
    this.loadAppts();
  }

  changePaymentStatusFilter(statusValues: string[]) {
    this.paymentStatusFilterValues = statusValues;
    this.paymentStatusFilter = statusValues.map(v => ApptPaymentStatus.requireFromValue(v));
    this.loadAppts();
  }

  changeDoctorFilter(doctorId: string | null) {
    // Prevent doctors from changing the filter - they can only see their own appointments
    if (this.isUserDoctor) {
      console.warn('Doctors cannot change the doctor filter');
      return;
    }
    this.doctorFilter = doctorId === 'all' ? null : doctorId;
    this.loadAppts();
  }
  //endregion

  //region Computed
  get filteredAppointments(): Appointment[] {
    const filtered = this.appointments.filter(apt => {
      const matchesSearch = this.searchQuery === '' || 
        apt.code.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        apt.patientName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        apt.doctorName.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      // Updated to use the new filter arrays properly
      const matchesStatus = this.apptStatusFilter.length === 0 || 
        this.apptStatusFilter.some(status => status.value === apt.status);
      
      const matchesPayment = this.paymentStatusFilter.length === 0 || 
        this.paymentStatusFilter.some(status => status.value === apt.paymentStatus);
      
      // CRITICAL: Ensure doctor filter is applied correctly
      // Compare both as strings to avoid type mismatch
      const matchesDoctor = !this.doctorFilter || String(apt.doctorId) === String(this.doctorFilter);
      
      return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
    });

    // Debug logging for doctor filtering (remove in production)
    if (this.isUserDoctor) {
      console.log('Doctor Filter Active:', {
        doctorFilter: this.doctorFilter,
        totalAppointments: this.appointments.length,
        filteredAppointments: filtered.length,
        sampleDoctorIds: this.appointments.slice(0, 3).map(a => a.doctorId)
      });
    }

    return filtered;
  }

  get hasSearchOrFilters(): boolean {
    if (this.searchQuery) return true;
    if (this.apptStatusFilter.length > 0) return true;
    if (this.paymentStatusFilter.length > 0) return true;
    // Don't show doctor filter as "active" if user is a doctor (it's automatic)
    if (this.doctorFilter && !this.isUserDoctor) return true;
    return false;
  }
  //endregion

  //region Load Appointments
  async loadAppts() {
    try {
      runInAction(() => {
        this.apptsListState = DataState.loading();
      });

      const response = await fetch('http://45.194.46.34:20040/dev/api/v2/appointments/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pageNumber: 0,
          pageSize: 1000
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch appointments');
      }

      const data: ApiResponse = await response.json();
      
      const transformedAppointments: Appointment[] = data.content.map((apt: ApiAppointment) => {
        const startDate = new Date(apt.slotStartsAt);
        const endDate = new Date(apt.slotEndsAt);
        
        return {
          id: apt.apptId,
          code: apt.apptCode,
          date: startDate,
          startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          patientName: apt.patientName,
          doctorName: `Dr. ${apt.doctorFirstName} ${apt.doctorLastName}`,
          doctorId: String(apt.doctorId), // Convert to string to ensure consistency
          status: apt.status,
          paymentStatus: apt.paymentStatus,
          uid: apt.apptUid
        };
      });

      const uniqueDoctors: Doctor[] = Array.from(
        new Map(
          transformedAppointments.map(apt => [apt.doctorId, apt.doctorName])
        ).entries()
      ).map(([id, name]) => ({ id, name }));

      runInAction(() => {
        this.appointments = transformedAppointments;
        this.doctors = uniqueDoctors;
        this.apptsListState = DataState.data(transformedAppointments);
      });
    } catch (error) {
      const appError = error instanceof Error ? error : new Error('An unknown error occurred');
      runInAction(() => {
        this.apptsListState = DataState.error(appError);
      });
    }
  }
  //endregion

  //region Helper Methods
  getStatusColor(status: string): string {
    const statusEnum = ApptStatus.fromValue(status);
    if (!statusEnum) return 'bg-gray-600 border-gray-500 text-gray-100';
    
    const colors: Record<string, string> = {
      'CONFIRMED': 'bg-blue-600 border-blue-500 text-blue-100',
      'SCHEDULED': 'bg-purple-600 border-purple-500 text-purple-100',
      'COMPLETED': 'bg-green-600 border-green-500 text-green-100',
      'CANCELLED': 'bg-red-600 border-red-500 text-red-100',
      'DRAFT': 'bg-yellow-600 border-yellow-500 text-yellow-100'
    };
    return colors[statusEnum.value] || 'bg-gray-600 border-gray-500 text-gray-100';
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

  getAppointmentsForDate(date: Date): Appointment[] {
    return this.filteredAppointments.filter(apt => 
      apt.date.getDate() === date.getDate() &&
      apt.date.getMonth() === date.getMonth() &&
      apt.date.getFullYear() === date.getFullYear()
    );
  }

  getAppointmentsForTimeSlot(date: Date, timeSlot: string): Appointment[] {
    return this.filteredAppointments.filter(apt => {
      const aptDate = apt.date;
      return aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear() &&
        apt.startTime.startsWith(timeSlot.split(':')[0]);
    });
  }

  getDateRangeText(): string {
    const monthNames: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    if (this.view === 'day') {
      return this.currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    } else if (this.view === 'week') {
      const weekDays = this.getWeekDays();
      const start = weekDays[0];
      const end = weekDays[6];
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else {
      return `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }
  }
  //endregion
}
//endregion