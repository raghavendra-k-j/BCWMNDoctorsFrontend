import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import dayjs from "dayjs";
import { generateVisitPrintHTML } from "./print/multipleprint";
import type { SessionStore } from "@/features/session/store";
import type { AppStore } from "@/features/app-shell/store";

type VisitListStoreProps = {
  navigate: NavigateFunction;
  sessionStore: SessionStore;
  appStore: AppStore;
};
import { GynacService } from "./api/services/services";
import type { VisitHistoryFilterReq } from "./api/model-schema";

import { VisitStorage } from "./utils/storage/visit-storage";
import type { VisitItem } from "./utils/types/visit-types";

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
  totalElements: number = 0;
  sortBy: string = "visitId";
  sortDirection: string = "DESC";

  showPrintView: boolean = false;
  printData: VisitItem[] = [];
  viewData: any | null = null;
  showViewPage: boolean = false;
  currentPatientId: string = "";

  sessionStore: SessionStore;
  appStore: AppStore;

  private debouncedLoadAppointments: () => void;

  constructor({ navigate, sessionStore, appStore }: VisitListStoreProps) {
    this.navigate = navigate;
    this.sessionStore = sessionStore;
    this.appStore = appStore;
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
      totalElements: observable,
      sortBy: observable,
      sortDirection: observable,
      selectedItems: observable,
      isWomanActive: observable,
      showPrintView: observable,
      printData: observable,
      viewData: observable,
      showViewPage: observable,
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
      closePrintView: action,
      viewVisit: action,
      closeView: action
    });

    this.debouncedLoadAppointments = debounce({
      callback: () => this.loadAppointments(this.currentPatientId)
    });
    // Removed automatic load on constructor without patientId
  }

  get appointments(): VisitItem[] {
    return this.appointmentsState.value || [];
  }

  get filteredAppointments(): VisitItem[] {
    // API handles filtering
    return this.appointments;
  }

  get paginatedAppointments(): VisitItem[] {
    // API handles pagination, so we return the whole current list
    return this.appointments;
  }

  get totalItems(): number {
    return this.totalElements;
  }

  get selectedItemsArray(): VisitItem[] {
    return this.appointments.filter((item) => this.selectedItems.has(item.id));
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
    this.currentPage = Math.max(1, page);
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

  //  async viewVisit(id: number) {
  //   console.log("viewVisit called for ID:", id, "PatientID:", this.currentPatientId);
  //   if (!this.currentPatientId) {
  //     console.warn("viewVisit ignored: No currentPatientId");
  //     return;
  //   }
  async viewVisit(id: number) {
    if (!this.currentPatientId) return;

    try {
      const result = await GynacService.getVisitDetails(this.currentPatientId, id.toString());

      if (result.isData()) {
        runInAction(() => {
          this.viewData = result.getData();
          this.showViewPage = true;
        });
      } else {
        console.error("Failed to fetch visit details for view", result.getError());
      }
    } catch (error) {
      console.error("View error", error);
    }
  }

  closeView() {
    this.showViewPage = false;
    this.viewData = null;
  }

  async printSingleVisit(id: number) {
    if (!this.currentPatientId) {
      console.warn("printSingleVisit called without patientId");
      return;
    }

    // Open window immediately to avoid pop-up blocker
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      console.error("Pop-up blocked or failed to open");
      return;
    }
    printWindow.document.write("<html><body style='font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;'><div>Preparing print view...</div></body></html>");

    try {
      const [visitResult, patientResult] = await Promise.all([
        GynacService.getVisitSummaryForPrint(this.currentPatientId, id.toString()),
        GynacService.getPatientDetails(this.currentPatientId)
      ]);

      let visitSummary = null;
      if (visitResult.isData()) {
        visitSummary = visitResult.getData();
      } else {
        console.error("Failed to fetch visit summary for print", visitResult.getError());
        printWindow.close();
        return;
      }

      let patientDetails = null;
      if (patientResult.isData()) {
        patientDetails = patientResult.getData();
      }

      this.triggerPrint([visitSummary], patientDetails, printWindow);

    } catch (error) {
      console.error("Print error", error);
      printWindow.close();
    }
  }

  async printSelectedVisits() {
    if (!this.currentPatientId) return;

    const visitsToPrint =
      this.selectedItemsArray.length > 0
        ? this.selectedItemsArray
        : [];

    if (!visitsToPrint.length) return;

    // Open window immediately to avoid pop-up blocker
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write("<html><body style='font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;'><div>Preparing print view...</div></body></html>");

    try {
      const summaryPromises = visitsToPrint.map(v =>
        GynacService.getVisitSummaryForPrint(this.currentPatientId, v.id.toString())
      );

      const patientPromise = GynacService.getPatientDetails(this.currentPatientId);

      const [results, patientResult] = await Promise.all([
        Promise.all(summaryPromises),
        patientPromise
      ]);

      const successfulSummaries: any[] = [];
      for (const res of results) {
        if (res.isData()) {
          successfulSummaries.push(res.getData());
        }
      }

      let patientDetails = null;
      if (patientResult.isData()) {
        patientDetails = patientResult.getData();
      }

      if (successfulSummaries.length > 0) {
        this.triggerPrint(successfulSummaries, patientDetails, printWindow);
      } else {
        printWindow.close();
      }

    } catch (error) {
      console.error("Batch print error", error);
      printWindow.close();
    }
  }

  private triggerPrint(visits: any[], patientDetails: any = null, existingWindow?: Window | null) {
    const printWindow = existingWindow || window.open("", "_blank");
    if (!printWindow) return;

    const now = new Date();
    const printDateTime = dayjs(now).format('DD-MM-YY, h:mm A');
    const printDateFull = dayjs(now).format('DD-MM-YY');

    const currentUserFullName = this.sessionStore.currentUser?.fullName || "";

    const htmlContent = generateVisitPrintHTML(
      visits,
      patientDetails,
      printDateTime,
      printDateFull,
      currentUserFullName,
      this.appStore.logoPath
    );

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Use a small timeout to ensure styles load (especially tailwind cdn)
    setTimeout(() => {
      printWindow.print();
    }, 500);
  }

  //  Load from API
  async loadAppointments(patientId?: string) {
    if (patientId) {
      this.currentPatientId = patientId;
    }

    if (!this.currentPatientId) {
      console.warn("loadAppointments called without patientId");
      return;
    }

    try {
      runInAction(() => {
        this.appointmentsState = DataState.loading();
      });

      const filters: VisitHistoryFilterReq = {
        page: Math.max(0, this.currentPage - 1),
        size: this.pageSize,
        sortBy: this.sortBy,
        sortDirection: this.sortDirection,
        search: this.searchQuery || undefined,
        consultationMode: this.filterVisitType || undefined,
        fromDate: this.filterDateFrom || undefined,
        toDate: this.filterDateTo || undefined,
        // seenBy filter not supported by API yet
      };

      const result = await GynacService.getVisitHistory(this.currentPatientId, "Gyane", filters);

      if (result.isError()) {
        throw result.getError();
      }

      const response = result.getData();

      this.totalElements = response.totalElements;

      const data: VisitItem[] = response.content.map(apiItem => ({
        id: apiItem.visitId,
        visit_type: apiItem.visitType || "Gynae Checkup",
        visit_date: apiItem.visitDate,
        weight: apiItem.weight || 0,
        bp: (apiItem.bpSystolic && apiItem.bpDiastolic) ? `${apiItem.bpSystolic}/${apiItem.bpDiastolic}` : "-",
        seen_by: apiItem.seenBy || "-",
        complaints: apiItem.presentComplaints || apiItem.complaints || "-",
        follow_up_date: apiItem.followUpDate || undefined,
        visit_time: "00:00",
        risks: "-",
        labs: apiItem.labs || [],
        scans: apiItem.scans || [],
        consultation_mode: apiItem.consultationMode || undefined,
        visit_category: apiItem.visitCategory || undefined,
      } as VisitItem));

      runInAction(() => {
        this.appointmentsState = DataState.data(data);
      });
    } catch (error) {
      console.error(error);
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }
}