import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

import { PrintTemplate } from "./printtemplate";
import { generateVisitPrintHTML } from "../gynac/multipleprint";



type VisitListStoreProps = {
  navigate: NavigateFunction;
};

export interface VisitItem {
  id: number;
  visit_type: string;
  visit_date: string;
  visit_time?: string;
  seen_by: string;
  consultation_mode?: string;
  recent_weight_change?: string;
  recent_weight_change_comments?: string;
    follow_up_date?: string; 
  // Basic Vitals
  weight: number;
  bp: string; // e.g., "120/80"
  pulse?: number;

  // Complaints & Follow-up
  complaints: string;
  risks: string;
  doctor_notes?: string;
  next_visit?: string;
  prescriptions?: string;
  scans?: string;

  // Billing
  amount_to_collect?: number;

  // ✅ Obstetric History
  menstrual_status?: string;
  menopause_attained_year?: string;
  lmp?: string;
  para?: string;
  contraception?: string;
  cervical_screening_done?: string;
  cervical_screening_type?: string;
  cervical_screening_last_date?: string;
  cervical_screening_result?: string;
  previous_smear?: string;
  menstrual_cycles?: string;

  // ✅ Presenting Complaints
  micturition?: string;
  bowels?: string;

  // ✅ Menstrual Pattern
  menstrual_pattern?: string;
  menarche_age?: string;
  flow?: string;
  cycle_length?: string;
  bleeding_duration?: string;
  pain_with_periods?: string;
  duration_of_pain?: string[];
  inter_menstrual_bleeding?: string;
  post_coital_bleeding?: string;

  // ✅ Physical Examination
  height?: number;
  bmi?: number;
  pallor?: string;
  goiter?: string;
  cvs?: string;
  breasts?: string;
  rs?: string;
  pa?: string;

  // ✅ VE Examination
  ve_vv?: string;
  cervix?: string;
  uterus?: string;
  adnexa?: string;

  // ✅ Assessment
  impression?: string;
  lab_test?: string;

  // ✅ Print Template Fields
  sfh?: number;
  gest_age_weeks?: number;
  gest_age_days?: number;
  presentation?: string;
  fetal_heart?: string;
  plan_of_management?: string;
  tests?: string;
  prescriptions_data?: any[];
}

// ✅ EXPORT VisitStorage class for Gynac visits
export class VisitStorage {
  private static visits: VisitItem[] = [
    {
      id: 1,
      visit_type: "Gynae Checkup",
      visit_date: "2024-12-01",
      visit_time: "09:00",
      weight: 58.0,
      bp: "110/70",
      consultation_mode: "In-person",
      seen_by: "Dr. Sarah Johnson",
      complaints: "Persistent pelvic pain and irregular cycles for 2 months.",
      risks: "None identified",
      menstrual_status: "Reproductive",
      lmp: "2024-11-20",
      para: "G0P0",
      contraception: "Pill",
      cervical_screening_done: "yes",
      cervical_screening_type: "Pap smear",
      cervical_screening_last_date: "2024-06-15",
      cervical_screening_result: "Normal",
      menstrual_pattern: "irregular",
      menarche_age: "13",
      flow: "heavy",
      cycle_length: "35",
      bleeding_duration: "7",
      pain_with_periods: "yes",
      duration_of_pain: ["Day 1", "Day 2"],
      inter_menstrual_bleeding: "no",
      post_coital_bleeding: "no",
      micturition: "normal",
      bowels: "constipation",
      height: 165,
      bmi: 21.3,
      pulse: 72,
      pallor: "No",
      goiter: "No",
      cvs: "Normal",
      breasts: "Normal",
      rs: "Clear",
      pa: "Soft",
      ve_vv: "Healthy",
      cervix: "Closed",
      uterus: "Normal size, anteverted",
      adnexa: "No masses",
      impression: "PCOS suspected",
      lab_test: "FSH, LH, Prolactin, Ultrasound Pelvis",
      amount_to_collect: 500,
      next_visit: "2025-01-05"
    },
    {
      id: 2,
      visit_type: "Gynae Follow-up",
      visit_date: "2025-01-05",
      visit_time: "11:30",
      weight: 57.5,
      bp: "115/75",
      consultation_mode: "In-person",
      seen_by: "Dr. Sarah Johnson",
      complaints: "Checking lab results. Pain slightly improved with lifestyle changes.",
      risks: "None identified",
      menstrual_status: "Reproductive",
      lmp: "2024-12-28",
      para: "G0P0",
      contraception: "Pill",
      cervical_screening_done: "yes",
      cervical_screening_type: "Pap smear",
      cervical_screening_last_date: "2024-06-15",
      cervical_screening_result: "Normal",
      menstrual_pattern: "regular",
      menarche_age: "13",
      flow: "moderate",
      cycle_length: "28",
      bleeding_duration: "5",
      pain_with_periods: "yes",
      duration_of_pain: ["Day 1"],
      inter_menstrual_bleeding: "no",
      post_coital_bleeding: "no",
      micturition: "normal",
      bowels: "normal",
      height: 165,
      bmi: 21.1,
      pulse: 68,
      pallor: "No",
      goiter: "No",
      cvs: "Normal",
      breasts: "Normal",
      rs: "Clear",
      pa: "Soft, non-tender",
      ve_vv: "Healthy",
      cervix: "Normal",
      uterus: "Normal",
      adnexa: "Normal",
      impression: "Hormonal imbalance stabilized",
      lab_test: "None",
      amount_to_collect: 300,
      next_visit: "2025-04-05"
    }
  ];

  private static nextId = 3;

  static getAll(): VisitItem[] {
    return [...this.visits];
  }

  static add(visit: Omit<VisitItem, 'id'>): VisitItem {
    const newVisit: VisitItem = {
      ...visit,
      id: this.nextId++,
    };
    this.visits.unshift(newVisit); // Add to beginning
    console.log('✅ VisitStorage.add() called, new gynac visit:', newVisit);
    console.log('✅ Total gynac visits now:', this.visits.length);
    return newVisit;
  }

  static update(id: number, visit: Partial<VisitItem>): VisitItem | null {
    const index = this.visits.findIndex(v => v.id === id);
    if (index === -1) return null;

    this.visits[index] = { ...this.visits[index], ...visit };
    console.log('✅ VisitStorage.update() called, updated gynac visit:', this.visits[index]);
    return this.visits[index];
  }

  static delete(id: number): boolean {
    const index = this.visits.findIndex(v => v.id === id);
    if (index === -1) return false;

    this.visits.splice(index, 1);
    return true;
  }

  static getById(id: number): VisitItem | null {
    return this.visits.find(v => v.id === id) || null;
  }
}

export class VisitListStore {
  applyFilters() {
    // Trigger reload when filters change
    this.loadAppointments();
  }

  navigate: NavigateFunction;
  searchQuery: string = "";
  currentPage: number = 1;
  pageSize: number = 10;
  appointmentsState: DataState<VisitItem[]> = DataState.init();
  showAncAdd: boolean = false;
  editData: VisitItem | null = null;
  selectedItems: Set<number> = new Set();
  filterVisitType: string = "";
  filterDateFrom: string = "";
  filterDateTo: string = "";
  filterSeenBy: string = "";
  isWomanActive: boolean = true;

  showPrintView: boolean = false;
  printData: VisitItem[] = [];

  private debouncedLoadAppointments: () => void;

  constructor({ navigate }: VisitListStoreProps) {
    this.navigate = navigate;
    makeObservable(this, {
      searchQuery: observable,
      currentPage: observable,
      pageSize: observable,
      appointmentsState: observable.ref,
      showAncAdd: observable,
      editData: observable,
      filterVisitType: observable,
      filterDateFrom: observable,
      filterDateTo: observable,
      filterSeenBy: observable,
      selectedItems: observable,
      isWomanActive: observable,
      showPrintView: observable,
      printData: observable,
      changeSearchQuery: action,
      changePageSize: action,
      changePage: action,
      setShowAncAdd: action,
      openAncAdd: action,
      closeAncAdd: action,
      navigateToEditVisit: action,
      setFilterVisitType: action,
      setFilterDateRange: action,
      setFilterSeenBy: action,
      clearFilters: action,
      toggleItemSelection: action,
      selectAllItems: action,
      clearSelection: action,
      openPrintView: action,
      closePrintView: action
    });

    this.debouncedLoadAppointments = debounce({
      callback: () => this.loadAppointments()
    });
    this.loadAppointments();
  }

  get appointments(): VisitItem[] {
    return this.appointmentsState.value || [];
  }

  get filteredAppointments(): VisitItem[] {
    if (!this.appointmentsState.isLoaded) return [];

    const term = this.searchQuery.toLowerCase();
    return this.appointments.filter((item) => {
      const searchTerm = term?.trim().replace(/\s+/g, "").toLowerCase() ?? "";

      const d = new Date(item.visit_date);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");

      const date1 = `${y}-${m}-${day}`.replace(/\s+/g, "").toLowerCase();
      const date2 = `${day}/${m}/${y}`.replace(/\s+/g, "").toLowerCase();
      const date3 = `${day}-${m}-${y}`.replace(/\s+/g, "").toLowerCase();

      const seenBy = item.seen_by?.replace(/\s+/g, "").toLowerCase() ?? "";

      const matchesSearch =
        !searchTerm ||
        date1.includes(searchTerm) ||
        date2.includes(searchTerm) ||
        date3.includes(searchTerm) ||
        seenBy.includes(searchTerm);

      const matchesVisitType =
        !this.filterVisitType ||
        item.visit_type.toLowerCase().replace(/\s+/g, "_") ===
          this.filterVisitType.toLowerCase();

      const matchesDateRange =
        (!this.filterDateFrom ||
          new Date(item.visit_date) >= new Date(this.filterDateFrom)) &&
        (!this.filterDateTo ||
          new Date(item.visit_date) <= new Date(this.filterDateTo));

      const matchesSeenBy =
        !this.filterSeenBy ||
        item.seen_by
          .toLowerCase()
          .replace(/\./g, "")
          .replace(/\s+/g, "_") === this.filterSeenBy.toLowerCase();

      return (
        matchesSearch && matchesVisitType && matchesDateRange && matchesSeenBy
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

  get selectedItemsArray(): VisitItem[] {
    return this.appointments.filter((item) => this.selectedItems.has(item.id));
  }

  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.currentPage = 1;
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

  setShowAncAdd(show: boolean) {
    this.showAncAdd = show;
  }

  async openAncAdd() {
    this.editData = null;
    this.showAncAdd = true;
  }

  closeAncAdd() {
    this.editData = null;
    this.showAncAdd = false;
    // ✅ Reload data when closing the form
    console.log('✅ closeAncAdd() - reloading gynac appointments...');
    this.loadAppointments();
  }

  navigateToEditVisit(id: number) {
    const visit = this.appointments.find((v) => v.id === id);
    if (visit) {
      this.editData = visit;
      this.showAncAdd = true;
    }
  }

  setFilterVisitType(visitType: string) {
    this.filterVisitType = visitType;
    this.currentPage = 1;
  }

  setFilterDateRange(from: string, to: string) {
    this.filterDateFrom = from;
    this.filterDateTo = to;
    this.currentPage = 1;
  }

  setFilterSeenBy(seenBy: string) {
    this.filterSeenBy = seenBy;
    this.currentPage = 1;
  }

  clearFilters() {
    this.filterVisitType = "";
    this.filterDateFrom = "";
    this.filterDateTo = "";
    this.filterSeenBy = "";
    this.currentPage = 1;
  }

  toggleItemSelection(id: number) {
    if (this.selectedItems.has(id)) {
      this.selectedItems.delete(id);
    } else {
      this.selectedItems.add(id);
    }
  }

  selectAllItems() {
    this.paginatedAppointments.forEach((item) =>
      this.selectedItems.add(item.id)
    );
  }

  clearSelection() {
    this.selectedItems.clear();
  }

  openPrintView() {
    this.printData =
      this.selectedItemsArray.length > 0
        ? this.selectedItemsArray
        : this.appointments;
    this.showPrintView = true;
  }

  closePrintView() {
    this.showPrintView = false;
    this.printData = [];
  }

  printSingleVisit(id: number) {
    const visit = this.appointments.find((item) => item.id === id);
    if (!visit) return;

    PrintTemplate.print({
      visit,
      patientName: "Jane Doe",
      mrn: "MH202501",
      age: "27 years",
      gravidaPara: "G1P0"
    });
  }

  printSelectedVisits() {
    const visits =
      this.selectedItemsArray.length > 0
        ? this.selectedItemsArray
        : this.appointments;

    if (!visits.length) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const now = new Date();
    const printDateTime =
      now.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "2-digit"
      }) +
      ", " +
      now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      });

    const printDateFull = now.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric"
    });

    const htmlContent = generateVisitPrintHTML(
      visits,
      printDateTime,
      printDateFull
    );

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.print();
    }, 500);
  }

  // ✅ Load from storage instead of hardcoded data
  async loadAppointments() {
    try {
      runInAction(() => {
        this.appointmentsState = DataState.loading();
      });

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 300));

      const data = VisitStorage.getAll();
      console.log('✅ loadAppointments() loaded:', data.length, 'gynac visits');

      runInAction(() => {
        this.appointmentsState = DataState.data(data);
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }
}