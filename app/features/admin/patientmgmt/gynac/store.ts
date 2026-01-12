import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { generateVisitPrintHTML } from "./print/multipleprint";
import { PrintTemplate } from "./print/printtemplate";



type VisitListStoreProps = {
  navigate: NavigateFunction;
};

import type { VisitItem } from "./dummy-data";
import { VisitStorage } from "./visit-storage";

export type { VisitItem };
export { VisitStorage };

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

  //  Load from storage instead of hardcoded data
  async loadAppointments() {
    try {
      runInAction(() => {
        this.appointmentsState = DataState.loading();
      });

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 300));

      const data = VisitStorage.getAll();
      console.log(' loadAppointments() loaded:', data.length, 'gynac visits');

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