import { toAppError } from "@/core/error/app-error-factory";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import dayjs from "dayjs";
import { generateVisitPrintHTML } from "./print/multipleprint";
import type { SessionStore } from "@/features/session/store";
import type { AppStore } from "@/features/app-shell/store";
import { printWithIframe } from "@/features/shared/utils/print-iframe-helper";
import { toast } from "sonner";
import i18n from "@/i18n/i18n";
import { gynecologyNamespace, prescriptionNamespace } from "@/i18n/namespaces";
import { isMobileDevice } from "@/features/meeting/core/device-specs";

type VisitListStoreProps = {
  navigate: NavigateFunction;
  sessionStore: SessionStore;
  appStore: AppStore;
};

import type { VisitHistoryFilterReq } from "../api/index/gynac-model-schema";

import { VisitStorage } from "./utils/storage/visit-storage";
import type { VisitItem } from "./utils/types/visit-types";
import { GynacService } from "../api/services/gynac-services/services";
import { getDrugAllergies } from "@/domain/medical-history/services/drug-allergies-service";
import { logger } from "@/core/utils/logger";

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
  filterConsultationModes: string[] = [];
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
      filterConsultationModes: observable,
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
      setFilterConsultationModes: action,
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

  setFilterConsultationModes(modes: string[]) {
    this.filterConsultationModes = modes;
    // Also update the single string for API compatibility if needed
    this.filterVisitType = modes.length === 1 ? modes[0] : "";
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
    this.filterConsultationModes = [];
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
        logger.error("Failed to fetch visit details for view", result.getError());
      }
    } catch (error) {
      logger.error("View error", error);
    }
  }

  closeView() {
    this.showViewPage = false;
    this.viewData = null;
  }

  async printSingleVisit(id: number) {
    if (!this.currentPatientId) {
      logger.error("printSingleVisit called without patientId");
      return;
    }



    try {
      const [visitResult, patientResult, allergiesResult] = await Promise.all([
        GynacService.getVisitSummaryForPrint(this.currentPatientId, id.toString()),
        GynacService.getPatientDetails(this.currentPatientId),
        getDrugAllergies(this.currentPatientId)
      ]);

      let visitSummary = null;
      if (visitResult.isData()) {
        visitSummary = visitResult.getData();
        if (allergiesResult.isData()) {
          (visitSummary as any).drugAllergies = allergiesResult.getData();
        }
      } else {
        logger.error("Failed to fetch visit summary for print", visitResult.getError());
        return;
      }

      let patientDetails = null;
      if (patientResult.isData()) {
        patientDetails = patientResult.getData();
      }

      await this.triggerPrint([visitSummary], patientDetails);

    } catch (error) {
      logger.error("Print error", error);
    }
  }

  async printSelectedVisits() {
    if (!this.currentPatientId) return;

    const visitsToPrint =
      this.selectedItemsArray.length > 0
        ? this.selectedItemsArray
        : [];

    if (!visitsToPrint.length) return;



    try {
      const summaryPromises = visitsToPrint.map(v =>
        GynacService.getVisitSummaryForPrint(this.currentPatientId, v.id.toString())
      );

      const patientPromise = GynacService.getPatientDetails(this.currentPatientId);

      const allergiesPromise = getDrugAllergies(this.currentPatientId);

      const [results, patientResult, allergiesResult] = await Promise.all([
        Promise.all(summaryPromises),
        patientPromise,
        allergiesPromise
      ]);

      const drugAllergies = allergiesResult.isData() ? allergiesResult.getData() : [];

      const successfulSummaries: any[] = [];
      for (const res of results) {
        if (res.isData()) {
          const summary = res.getData();
          (summary as any).drugAllergies = drugAllergies;
          successfulSummaries.push(summary);
        }
      }

      let patientDetails = null;
      if (patientResult.isData()) {
        patientDetails = patientResult.getData();
      }

      if (successfulSummaries.length > 0) {
        await this.triggerPrint(successfulSummaries, patientDetails);
      }

    } catch (error) {
      logger.error("Batch print error", error);
    }
  }

  private async triggerPrint(visits: any[], patientDetails: any = null) {
    try {
      await i18n.loadNamespaces([gynecologyNamespace, prescriptionNamespace]);
    } catch (e) {
      logger.error("Failed to preload print namespaces", e);
    }

    const now = new Date();
    const printDateTime = dayjs(now).format('DD-MM-YY, h:mm A');
    const printDateFull = dayjs(now).format('DD-MM-YY');
    const currentUserFullName = this.sessionStore.currentUser?.fullName || "";

    const htmlContent = generateVisitPrintHTML(
      visits,
      printDateTime,
      printDateFull,
      this.appStore.logoPath,
      isMobileDevice()
    );

    // Print using iframe
    printWithIframe(htmlContent, () => {
      // toast.success("Saved successfully! Check your downloads.");
    });
  }

  //  Load from API
  async loadAppointments(patientId?: string) {
    if (patientId) {
      this.currentPatientId = patientId;
    }

    if (!this.currentPatientId) {
      logger.error("loadAppointments called without patientId");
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

      const result = await GynacService.getVisitHistory(this.currentPatientId, "Gynae", filters);

      if (result.isError()) {
        throw result.getError();
      }

      const response = result.getData();

      runInAction(() => {
        this.totalElements = response.totalElements;
      });
      const data: VisitItem[] = response.content.map(apiItem => {
        // visitDate from API may be a full ISO datetime (e.g. "2026-04-14T13:44:00")
        // or just a date string (e.g. "2026-04-14").
        // Extract date and time parts accordingly.
        const parsedDate = dayjs(apiItem.visitDate);
        const dateOnly = parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : apiItem.visitDate;
        // Use explicit visitTime if available, otherwise extract from visitDate if it includes time
        const timeOnly = apiItem.visitTime
          || (apiItem.visitDate && apiItem.visitDate.includes("T")
            ? parsedDate.format("HH:mm")
            : undefined);

        return {
          id: apiItem.visitId,
          visit_type: apiItem.visitType || "Gynae Checkup",
          visit_date: dateOnly,
          weight: apiItem.weight || 0,
          bp: (apiItem.bpSystolic && apiItem.bpDiastolic) ? `${apiItem.bpSystolic}/${apiItem.bpDiastolic}` : "-",
          seen_by: apiItem.seenBy || "-",
          complaints: apiItem.presentComplaints || apiItem.complaints || "-",
          follow_up_date: apiItem.followUpDate || undefined,
          visit_time: timeOnly,
          risks: "-",
          labs: apiItem.labs || [],
          scans: apiItem.scans || [],
          consultation_mode: apiItem.consultationMode || undefined,
          visit_category: apiItem.visitCategory || undefined,
        } as VisitItem;
      });

      runInAction(() => {
        this.appointmentsState = DataState.data(data);
      });
    } catch (error) {
      logger.error(error);
      const appError = toAppError(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }
}