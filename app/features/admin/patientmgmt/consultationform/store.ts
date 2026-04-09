import { FieldsController } from "@/ui/forms/fields-controller";
import { action, makeAutoObservable, observable, reaction } from "mobx";
import type { SessionStore } from "@/features/session/store";
import type { AppStore } from "@/features/app-shell/store";
import { errorToast, loadingToast, successToast, warningToast, validationErrorToast, dismissToast } from "@/ui/components/toast";
import { VisitFormStore } from "./visitform/store";
import { LabsScansStore } from "./labsscans/store";
import { NextAppointmentStore } from "./nextappointment/store";
import { GynacBranchStore } from "../gynac/gynaecological-visit-form/stores/gynac-branch-store";
import { DEFAULT_ONLINE_BRANCH_NAME } from "@/domain/facilitymgmt/constants/branch-const";
import type { VisitApptStore } from "../components/visit-appt/store";
import { PrescriptionStore } from "../shared/prescription/prescription-store";
import { generateConsultationPrintHTML } from "./print-utils";

// Import services
import {
  createConsultation,
  updateConsultation,
  fetchVisitNumber,
  fetchConsultationByVisitId,
  fetchAllConsultations,
} from "./services";
import { getObstetricSummary } from "@/features/common/obs-history/api/services/services";
import { getPregnancyByPatientId } from "../currentpregnancy/service";
import dayjs from "dayjs";
import { printWithIframe } from "@/features/shared/utils/print-iframe-helper";


// Import models
import type {
  ConsultationRecord,
  AppointmentDetails,
  InvestigationData,
  CreateConsultationRequest,
  UpdateConsultationRequest,
} from "./model";
import type { PrescriptionData } from "../shared/prescription/types";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { isMobileDevice } from "@/features/meeting/core/device-specs";
import { runInAction } from "mobx";

import {
  calculateGestationalAge,
  calculateGestationalAgeFromEDD,
  calculatePostnatalAge
} from "@/calculations/pregnancy";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";
import { formatLocalDateIso, formatLocalDateTimeIso } from "@/core/utils/date-fmt";
import { GynacService } from "../api/services/gynac-services/services";


// ============ INTERFACES ============
type FormMode = "view" | "add" | "edit";

// Re-export types for convenience
export type { ConsultationRecord, PrescriptionData, AppointmentDetails, InvestigationData };

// ============ STORE CLASS ============

export class ConsultationFormStore {
  form = new FieldsController();
  sessionStore: SessionStore;
  appStore: AppStore;
  visitApptStore: VisitApptStore;

  // Form Fields
  // Sub-stores
  visitForm: VisitFormStore;
  labsScans: LabsScansStore;
  nextAppointment: NextAppointmentStore;
  branchStore: GynacBranchStore;

  // Shortcuts for backward compatibility or ease of access if needed
  // (Ideally UI should bind to store.visitForm.visitNumber)

  // Prescription Management
  prescriptionStore: PrescriptionStore;

  // Data
  // consultations: ConsultationRecord[] = []; // Converted to computed
  allConsultations: ConsultationRecord[] = [];
  currentPatientId: string | null = null;
  searchQuery: string = "";

  // Pagination
  currentPage = 1;
  pageSize = 10;
  // totalItems = 0; // Converted to computed

  // UI State
  mode: FormMode = "view";
  editingConsultationId: string | null = null;
  fallbackApptId: string | null = null;
  selectedItems: Set<number> = new Set();
  activeTab: 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment' = 'form';


  // Pregnancy Data (for header display)
  pregnancyData: {
    lmpDate: string | null;
    eddDate: string | null;
    scanEDD: string | null;
    endDate: string | null;
    outCome: string | null;
  } | null = null;
  pregnancyLoadState: DataState<void> = DataState.init();
  parentVisitId: number = 0;

  // Previous Visit Data (for sidebar display)
  previousVisitData: ConsultationRecord | null = null;
  previousVisitLoadState: DataState<ConsultationRecord> = DataState.init();


  // Load States
  loadState: DataState<void> = DataState.init();
  visitNumberLoadState: DataState<void> = DataState.init();
  isCalculatingStatus: boolean = false;

  get lastVisitId(): number | null {
    const currentVisitNumber = parseInt(this.visitForm.visitNumber.value);

    if (!currentVisitNumber || currentVisitNumber <= 1) {
      return null;
    }

    const previousVisitNumber = currentVisitNumber - 1;
    const previousVisit = this.allConsultations.find(
      c => c.visitId === previousVisitNumber
    );

    return previousVisit ? previousVisit.visitId : null;
  }

  submitState: DataState<void> = DataState.init();

  private updateFollowUpDateValidator() {
    this.nextAppointment.updateValidators(this.mode);
  }

  // Filters
  statusFilters: string[] = [];
  fromDate: string = "";
  toDate: string = "";

  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.currentPage = 1;
  }

  setStatusFilters(status: string[]) {
    this.statusFilters = status;
    this.currentPage = 1;
  }

  setDateFilters(from: string, to: string) {
    this.fromDate = from;
    this.toDate = to;
    this.currentPage = 1;
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
  }

  get filteredConsultations() {
    let result = this.allConsultations;

    // Search
    if (this.searchQuery) {
      const lower = this.searchQuery.toLowerCase();
      result = result.filter(c =>
        (c.visitCategory && c.visitCategory.toLowerCase().includes(lower)) ||
        (c.complaints && c.complaints.toLowerCase().includes(lower)) ||
        (String(c.visitId).includes(lower))
      );
    }

    // Date Filter
    if (this.fromDate || this.toDate) {
      result = result.filter(c => {
        if (!c.visitDate) return false;
        const vDate = dayjs(c.visitDate);
        if (this.fromDate && vDate.isBefore(dayjs(this.fromDate), 'day')) return false;
        if (this.toDate && vDate.isAfter(dayjs(this.toDate), 'day')) return false;
        return true;
      });
    }

    // Status Filter
    if (this.statusFilters.length > 0) {
      result = result.filter(c =>
        c.visitCategory && this.statusFilters.includes(c.visitCategory)
      );
    }

    return result;
  }

  get consultations() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredConsultations.slice(start, end);
  }

  get totalItems() {
    return this.filteredConsultations.length;
  }

  constructor(sessionStore: SessionStore, appStore: AppStore, visitApptStore: VisitApptStore) {
    this.sessionStore = sessionStore;
    this.appStore = appStore;
    this.visitApptStore = visitApptStore;
    makeAutoObservable(this, {
      loadState: observable.ref,
      visitNumberLoadState: observable.ref,
      submitState: observable.ref,
      prescriptionStore: observable,
      selectedItems: observable,
      toggleItemSelection: action,
      selectAllItems: action,
      clearSelection: action,
      printSelectedConsultations: action,
      setActiveTab: action
    });
    this.visitForm = new VisitFormStore(this.form, this.sessionStore);
    this.labsScans = new LabsScansStore(this.form);
    this.nextAppointment = new NextAppointmentStore(this.form, () => this.visitForm.visitDate.value);
    this.branchStore = new GynacBranchStore();

    this.initFields();
    this.prescriptionStore = new PrescriptionStore("Anc");
    this.setupReactions();
    this.loadBranchOptions();
  }

  async loadBranchOptions() {
    await this.branchStore.loadBranchOptions();
    if (!this.isEditMode) {
      const onlineBranch = this.branchStore.branchOptions.find(b => b.name.toLowerCase() === DEFAULT_ONLINE_BRANCH_NAME);
      if (onlineBranch) {
        runInAction(() => {
          this.visitForm.branch.set(parseInt(onlineBranch.branchId));
          this.visitForm.branchName.set(onlineBranch.branchId); // matches optionValue in SelectFormField
        });
      }
    }
  }

  setActiveTab(tab: 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment') {
    this.activeTab = tab;
  }

  // ============ INITIALIZATION ============

  private setupReactions() {
    // Reactions are now handled in sub-stores where appropriate
    // But doctorNotes reaction involves visibleToPatient, both in VisitFormStore
    reaction(
      () => this.visitForm.doctorNotes.value,
      (newValue: string) => {
        if (!newValue || !newValue.trim() && this.visitForm.visibleToPatient.value) {
          this.visitForm.visibleToPatient.set(false);
        }
      }
    );

    // Update Gestational/Postnatal Age in status if visitDate changes in Add Mode
    reaction(
      () => this.visitForm.visitDate.value,
      () => {
        if (this.isAddMode) {
          this.updateVisitStatusBasedOnCategory();
        }
      }
    );

    // Update status when visit category (ANC/PNC) changes
    reaction(
      () => this.visitForm.visitCategory.value,
      (category: string) => {
        if (this.isAddMode) {
          this.updateVisitStatusBasedOnCategory(true); // Force update on explicit change
        }

        if (category?.toLowerCase() === "others") {
          this.visitForm.status.set("");
        }
      }
    );
  }

  private initFields() {
    // Main store fields (none left except metadata?)
    // All fields moved to sub-stores
  }

  // ============ API: FETCH VISIT NUMBER (API 3) ============

  async fetchVisitNumberForPatient(patientId: string): Promise<void> {
    runInAction(() => {
      this.visitNumberLoadState = DataState.loading();
    });

    const result = await fetchVisitNumber(patientId);

    if (result.isError()) {
      const appError = toAppError(result.error);
      runInAction(() => {
        this.visitNumberLoadState = DataState.error(appError);
      });
      logger.error("Error fetching visit number:", appError);
      errorToast(appError.message, {
        description: appError.description,
      });
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No visit number received"));
      runInAction(() => {
        this.visitNumberLoadState = DataState.error(appError);
      });
      errorToast("Failed to load visit number");
      return;
    }

    runInAction(() => {
      this.visitForm.visitNumber.set(result.data!);
      this.visitForm.visitNumber.validate();
      this.visitNumberLoadState = DataState.data(undefined);
    });
    logger.info("Visit number loaded:", result.data);

    // Load previous visit data for sidebar display
    const currentVisitNumber = parseInt(result.data!);
    if (currentVisitNumber > 1 && this.currentPatientId) {
      this.loadPreviousVisitData(this.currentPatientId, currentVisitNumber);
    }
  }

  // ============ API: LOAD CONSULTATION BY VISIT ID (API 4) ============

  async loadConsultationByVisitHistoryId(patientId: string, visitId: number): Promise<void> {
    runInAction(() => {
      this.loadState = DataState.loading();
    });

    logger.info("=== API 4: Fetching consultation details ===");
    logger.info("Patient ID:", patientId, "Visit ID:", visitId);

    const result = await fetchConsultationByVisitId(patientId, visitId);

    if (result.isError()) {
      const appError = toAppError(result.error);
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      logger.error(" Error loading consultation:", appError);

      errorToast(appError.message, {
        description: appError.description,
      });
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No consultation data received"));
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      errorToast("Failed to load consultation details");
      return;
    }

    const consultationData = result.data;
    logger.info(" Consultation loaded successfully from API 4:", consultationData);

    runInAction(() => {
      // Update the record in allConsultations
      const index = this.allConsultations.findIndex(c => c.visitId === consultationData.visitId);
      if (index !== -1) {
        this.allConsultations[index] = consultationData;
      } else {
        this.allConsultations.push(consultationData);
      }

      // Ensure editingConsultationId matches the loaded visitHistoryId
      if (consultationData.visitHistoryId) {
        this.editingConsultationId = String(consultationData.visitHistoryId);
      }

      this.populateForm(consultationData);
      this.loadState = DataState.data(undefined);
    });

    logger.debug("Form populated with consultation data:", { consultationData });

    this.fallbackApptId =
      consultationData.appointmentId && consultationData.appointmentId !== 0
        ? String(consultationData.appointmentId)
        : null;

    if (this.fallbackApptId) {
      await this.visitApptStore.onVisitDetailsLoaded(this.fallbackApptId);
    }

    // Load previous visit data for sidebar display
    if (consultationData.visitId > 1) {
      this.loadPreviousVisitData(patientId, consultationData.visitId);
    }
  }

  // ============ API: LOAD ALL CONSULTATIONS (API 5) ============

  async loadConsultations(patientId: string, visitType: string = "Anc,Pnc,Others"): Promise<void> {
    this.currentPatientId = patientId;
    runInAction(() => {
      this.loadState = DataState.loading();
    });

    const result = await fetchAllConsultations(patientId, visitType);

    if (result.isError()) {
      const appError = toAppError(result.error);
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      logger.error("Error loading consultations:", appError);
      errorToast(appError.message, {
        description: appError.description,
      });
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No consultations data received"));
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      errorToast("Failed to load consultations");
      return;
    }

    runInAction(() => {
      this.allConsultations = result.data!;
      // this.consultations = [...this.allConsultations]; // Computed
      // this.totalItems = this.consultations.length; // Computed
      this.loadState = DataState.data(undefined);
    });
    logger.info("Consultations loaded:", result.data.length, "records");

    // Load pregnancy data for header display
    await this.loadPregnancyData(patientId);
  }

  /**
   * Load pregnancy data for header display
   */
  async loadPregnancyData(patientId: string): Promise<void> {
    runInAction(() => {
      this.pregnancyLoadState = DataState.loading();
    });

    try {
      const result = await getPregnancyByPatientId(patientId);

      if (result.isError()) {
        const appError = toAppError(result.error);
        runInAction(() => {
          this.pregnancyLoadState = DataState.error(appError);
          this.pregnancyData = null;
        });
        logger.warn("Failed to load pregnancy data:", appError);
        return;
      }

      const data = result.data;
      runInAction(() => {
        if (data) {
          this.pregnancyData = {
            lmpDate: data.lmpDate || null,
            eddDate: data.eddDate || null,
            scanEDD: data.scanEDD || null,
            endDate: data.endDate || null,
            outCome: data.outCome || null,
          };
          this.pregnancyLoadState = DataState.data(undefined);

          if (this.isAddMode) {
            this.updateVisitStatusBasedOnCategory();
            // Automatically set to PNC, ANC, or Others based on stage
            if (!this.visitForm.visitCategory.value) {
              const outcome = data.outCome?.toLowerCase();
              if (outcome === "delivery") {
                this.visitForm.visitCategory.set("PNC");
              } else if (outcome && outcome !== "") {
                this.visitForm.visitCategory.set("Others");
              } else if (data.lmpDate || data.eddDate || data.scanEDD) {
                this.visitForm.visitCategory.set("ANC");
              }
            }
          }
        } else {
          this.pregnancyData = null;
          this.pregnancyLoadState = DataState.data(undefined);
        }
      });
      logger.info("Pregnancy data loaded successfully");
    } catch (error) {
      runInAction(() => {
        this.pregnancyLoadState = DataState.error(toAppError(error));
        this.pregnancyData = null;
      });
      logger.error("Error loading pregnancy data:", error);
    }
  }

  /**
   * Load previous visit data for sidebar display
   * Uses the simpler endpoint: /dev/api/api/visit-history/{patientId}/{visitId}
   */
  async loadPreviousVisitData(patientId: string, currentVisitId: number): Promise<void> {
    // Calculate previous visit number
    const previousVisitNumber = currentVisitId - 1;

    // Don't load if it's the first visit
    if (previousVisitNumber < 1) {
      runInAction(() => {
        this.previousVisitData = null;
        this.previousVisitLoadState = DataState.init();
      });
      return;
    }

    runInAction(() => {
      this.previousVisitLoadState = DataState.loading();
    });

    try {
      const result = await fetchConsultationByVisitId(patientId, previousVisitNumber);

      if (result.isError()) {
        const appError = toAppError(result.error);
        runInAction(() => {
          this.previousVisitLoadState = DataState.error(appError);
          this.previousVisitData = null;
        });
        logger.warn("Failed to load previous visit data:", appError);
        return;
      }

      if (!result.data) {
        runInAction(() => {
          this.previousVisitData = null;
          this.previousVisitLoadState = DataState.init();
        });
        logger.warn("No previous visit data received");
        return;
      }

      const visitData = result.data;
      runInAction(() => {
        this.previousVisitData = visitData;
        this.previousVisitLoadState = DataState.data(visitData);
      });
      logger.info("Previous visit data loaded successfully", { visitId: visitData.visitId });
    } catch (error) {
      runInAction(() => {
        this.previousVisitLoadState = DataState.error(toAppError(error));
        this.previousVisitData = null;
      });
      logger.error("Error loading previous visit data:", error);
    }
  }
  // Handled by prescriptionStore

  // ============ SELECTION MANAGEMENT ============

  toggleItemSelection(visitId: number) {
    if (this.selectedItems.has(visitId)) {
      this.selectedItems.delete(visitId);
    } else {
      this.selectedItems.add(visitId);
    }
  }

  selectAllItems() {
    this.consultations.forEach(c => {
      if (c.visitId) {
        this.selectedItems.add(c.visitId);
      }
    });
  }

  clearSelection() {
    this.selectedItems.clear();
  }

  get selectedItemsArray(): ConsultationRecord[] {
    return this.consultations.filter(c => c.visitId && this.selectedItems.has(c.visitId));
  }

  async printSelectedConsultations() {
    const ids = Array.from(this.selectedItems);
    if (ids.length === 0) return;

    if (!this.currentPatientId) {
      errorToast("Cannot print: Patient ID missing");
      return;
    }

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      // Fetch details for all selected visits
      const promises = ids.map(id => fetchConsultationByVisitId(this.currentPatientId!, id));
      const results = await Promise.all(promises);

      const consultationsToPrint: ConsultationRecord[] = [];
      results.forEach(res => {
        if (res.isData()) {
          consultationsToPrint.push(res.getData());
        }
      });

      if (consultationsToPrint.length === 0) {
        errorToast("No valid consultations found to print");
        runInAction(() => { this.loadState = DataState.data(undefined); });
        return;
      }

      // Get Patient Details
      let patientDetails = null;
      try {
        const pResult = await GynacService.getPatientDetails(this.currentPatientId);
        if (pResult.isData()) {
          patientDetails = pResult.getData();
        }
      } catch (e) {
        console.error("Failed to fetch patient details", e);
      }

      // If no patient details were found, printing the record will fail to produce a meaningful preview
      if (!patientDetails) {
        errorToast( "Strict Validation Error", {
          description: "Required patient template data (name/WNID) missing. Preview failed."
        });
        runInAction(() => { this.loadState = DataState.data(undefined); });
        return;
      }

      // Get Obstetric Summary
      let obsSummary = null;
      try {
        const obsResult = await getObstetricSummary(this.currentPatientId);
        if (obsResult.isData()) {
          obsSummary = obsResult.getData();
        }
      } catch (e) {
        console.error("Failed to fetch obstetric summary", e);
      }

      runInAction(() => { this.loadState = DataState.data(undefined); });

      // Generate HTML
      const now = new Date();
      const printDateTime = dayjs(now).format('DD-MM-YY, h:mm A');
      const printDateFull = dayjs(now).format('DD-MM-YY');
      const currentUserFullName = this.sessionStore.currentUser?.fullName || "";

      const html = generateConsultationPrintHTML(
        consultationsToPrint,
        patientDetails,
        obsSummary,
        printDateTime,
        printDateFull,
        currentUserFullName,
        this.appStore.logoPath,
        isMobileDevice()
      );

      if (!html) {
        errorToast("Print failed", {
          description: "No data available in print template. Preview cannot be loaded."
        });
        runInAction(() => { this.loadState = DataState.data(undefined); });
        return;
      }

      // Print using iframe
      printWithIframe(html);
    } catch (error) {
      console.error("Batch print error", error);
      const appError = toAppError(error);
      runInAction(() => { this.loadState = DataState.error(appError); });
      errorToast(appError.message, {
        description: appError.description,
      });
    }
  }

  // ============ MODE MANAGEMENT ============

  get isViewMode() {
    return this.mode === "view";
  }

  get isAddMode() {
    return this.mode === "add";
  }

  get isEditMode() {
    return this.mode === "edit";
  }

  get isFormOpen() {
    return this.mode === "add" || this.mode === "edit";
  }

  enterAddMode(queryParams?: { visitCategory?: string; parentVisitId?: string }) {
    this.mode = "add";
    this.editingConsultationId = null;
    this.activeTab = 'form';
    this.resetForm();
    this.updateFollowUpDateValidator();

    if (this.currentPatientId) {
      this.fetchVisitNumberForPatient(this.currentPatientId);

      // Handle query params coming from URL (Follow-up, Triage, etc)
      if (queryParams?.visitCategory) {
        this.visitForm.visitType.set(queryParams.visitCategory);
      }

      if (queryParams?.parentVisitId) {
        this.parentVisitId = parseInt(queryParams.parentVisitId) || 0;
      }

      // Pre-set ANC or PNC based on stage if pregnancy data exists
      if (this.pregnancyData) {
        const outcome = this.pregnancyData.outCome?.toLowerCase();
        if (outcome === "delivery") {
          this.visitForm.visitCategory.set("PNC");
        } else if (outcome && outcome !== "") {
          this.visitForm.visitCategory.set("Others");
        } else if (this.pregnancyData.lmpDate || this.pregnancyData.eddDate || this.pregnancyData.scanEDD) {
          this.visitForm.visitCategory.set("ANC");
        }
      }
    }
  }

  /**
   * Start a new related visit (Follow-up, Triage, or Reports Review) based on an existing record.
   */
  startRelatedVisit(parent: ConsultationRecord, category: string) {
    this.mode = "add";
    this.editingConsultationId = null;
    this.activeTab = 'form';
    this.resetForm();

    // The new visit's parent is the first visit of this series
    this.parentVisitId = parent.parentVisitId || parent.visitId || 0;

    // Set the visit stage (Follow-up, Triage, etc)
    // visitForm.visitType maps to the API's visitCategory
    this.visitForm.visitType.set(category);

    // Maintain the medical context (ANC, PNC, Others)
    // visitForm.visitCategory maps to the API's visitType
    const type = parent.visitType || "Others";
    this.visitForm.visitCategory.set(type);

    this.updateFollowUpDateValidator();

    // Recalculate gestational/postnatal age for the new visit
    this.updateVisitStatusBasedOnCategory(true);
  }

  enterEditMode(consultationId: string) {
    if (!this.currentPatientId) {
      errorToast("Patient ID not found");
      return;
    }

    logger.info("=== Entering edit mode ===");
    logger.info("Consultation ID:", consultationId);

    const consultation = this.allConsultations.find(
      c => c.visitHistoryId === Number(consultationId) || c.visitId === Number(consultationId)
    );

    if (!consultation) {
      logger.error("Consultation not found in allConsultations array");
      errorToast("Consultation not found. Please try again.");
      return;
    }

    if (!consultation.visitId) {
      logger.error("visitId is missing from consultation data");
      errorToast("Invalid consultation data");
      return;
    }

    this.mode = "edit";
    this.editingConsultationId = String(consultation.visitHistoryId || consultation.visitId);
    this.activeTab = 'form';
    this.updateFollowUpDateValidator();

    this.loadConsultationByVisitHistoryId(this.currentPatientId, consultation.visitId);
  }

  exitFormMode() {
    this.mode = "view";
    this.editingConsultationId = null;
    this.activeTab = 'form';
    this.resetForm();
    this.updateFollowUpDateValidator();
  }

  // ============ FORM OPERATIONS ============

  private populateForm(consultation: ConsultationRecord) {
    this.visitForm.populate(consultation);
    this.labsScans.populate(consultation);
    this.nextAppointment.populate(consultation);

    this.prescriptionStore.loadPrescriptions(consultation.prescriptions || []);

    if (consultation.investigations && Array.isArray(consultation.investigations) && consultation.investigations.length > 0) {
      const tests = consultation.investigations.map(inv => inv.test).filter(Boolean).join(', ');
      const scans = consultation.investigations.map(inv => inv.scans).filter(Boolean).join(', ');
      this.labsScans.labTests.set(tests || "");
      this.labsScans.scansImaging.set(scans || "");
      this.labsScans.investigationId = consultation.investigations[0]?.id || null; // 13Dec2025 - Bindu store inv id to store and update with same id
    } else {
      this.labsScans.labTests.set("");
      this.labsScans.scansImaging.set("");
    }

    this.parentVisitId = consultation.parentVisitId || 0;

    if (consultation.branchId) {
      const branchOpt = this.branchStore.branchOptions.find(b => Number(b.branchId) === consultation.branchId);
      if (branchOpt) {
        this.visitForm.branchName.set(branchOpt.name);
      }
    }

    this.form.captureInitialState();
    logger.info("Form populated with consultation data");
  }

  private getLinkedApptIdForSave(): string | null {
    return this.visitApptStore.optApptDetails?.apptId || this.fallbackApptId || null;
  }

  resetForm() {
    this.visitForm.reset();
    this.labsScans.reset();
    this.nextAppointment.reset();

    this.prescriptionStore.clearPrescriptions();
    this.parentVisitId = 0;
    this.fallbackApptId = null;

    // Reset branch to default online
    const onlineBranch = this.branchStore.branchOptions.find(b => b.name.toLowerCase() === DEFAULT_ONLINE_BRANCH_NAME);
    if (onlineBranch) {
      this.visitForm.branch.set(parseInt(onlineBranch.branchId));
      this.visitForm.branchName.set(onlineBranch.branchId); // matches optionValue in SelectFormField
    }

    this.form.captureInitialState();
  }

  get hasUnsavedChanges(): boolean {
    return this.form.hasChanges;
  }

  get isVisibleToPatientDisabled(): boolean {
    const notesValue = this.visitForm.doctorNotes.value;
    return !notesValue || !notesValue.trim();
  }

  validateForm(): boolean {
    const isFormValid = this.form.validateForm();
    if (!isFormValid) {
      const errors = this.form.getErrors();
      const errorMessages = Object.values(errors).filter(Boolean) as string[];

      logger.error("Form validation failed", errors);

      if (errorMessages.length > 0) {
        validationErrorToast(errorMessages);
      } else {
        errorToast("Please fix validation errors before saving");
      }

      return false;
    }
    return true;
  }

  // ============ SEARCH & FILTER ============
  // Methods moved to top and converted to computed properties

  // ============ DATA OPERATIONS ============

  async saveConsultation(): Promise<boolean> {
    let success: boolean;

    if (this.isAddMode) {
      success = await this.addConsultationRecord();
    } else if (this.isEditMode) {
      success = await this.updateConsultationRecord();
    } else {
      return false;
    }

    // After successful save, reload the list to ensure fresh data
    if (success && this.currentPatientId) {
      logger.info(" Save successful, reloading consultations list");
      await this.loadConsultations(this.currentPatientId);
    }

    return success;
  }

  async printSingleConsultation(visitId: number) {
    if (!this.currentPatientId) {
      errorToast("Cannot print: Patient ID missing");
      return;
    }

    // 1. Get Consultation Record
    // We try to find it in loaded consultations first
    let consultation = this.allConsultations.find(c => c.visitId === visitId);

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      // Always fetch fresh to ensure we have full details (prescriptions etc)
      const result = await fetchConsultationByVisitId(this.currentPatientId, visitId);

      if (result.isData()) {
        consultation = result.getData();
      } else {
        // Fallback to existing if API fails? Or error out?
        if (!consultation) {
          errorToast("Failed to load consultation details for printing");
          runInAction(() => { this.loadState = DataState.data(undefined); });
          return;
        }
      }

      // 2. Get Patient Details
      let patientDetails = null;
      try {
        const pResult = await GynacService.getPatientDetails(this.currentPatientId);
        if (pResult.isData()) {
          patientDetails = pResult.getData();
        }
      } catch (e) {
        console.error("Failed to fetch patient details", e);
      }

      // Check if critical template data exists
      if (!patientDetails) {
        errorToast("Print failed", {
          description: "Patient template record missing. Preview cannot be loaded."
        });
        runInAction(() => { this.loadState = DataState.data(undefined); });
        return;
      }

      // Get Obstetric Summary
      let obsSummary = null;
      try {
        const obsResult = await getObstetricSummary(this.currentPatientId);
        if (obsResult.isData()) {
          obsSummary = obsResult.getData();
        }
      } catch (e) {
        console.error("Failed to fetch obstetric summary", e);
      }

      runInAction(() => { this.loadState = DataState.data(undefined); });

      // 3. Generate HTML
      const now = new Date();
      const printDateTime = dayjs(now).format('DD-MM-YY, h:mm A');
      const printDateFull = dayjs(now).format('DD-MM-YY');
      const currentUserFullName = this.sessionStore.currentUser?.fullName || "";

      const html = generateConsultationPrintHTML(
        [consultation!], // We checked consultation is not null above
        patientDetails,
        obsSummary,
        printDateTime,
        printDateFull,
        currentUserFullName,
        this.appStore.logoPath,
        isMobileDevice()
      );

      if (html) {
          // 4. Print using iframe
          printWithIframe(html);
      }
    } catch (error) {
      console.error("Print error", error);
      const appError = toAppError(error);
      runInAction(() => { this.loadState = DataState.error(appError); });
      errorToast(appError.message, {
        description: appError.description,
      });
    }
  }



  /**
   * Main entry point for updating visit status based on ANC/PNC category
   */
  async updateVisitStatusBasedOnCategory(force: boolean = false) {
    const category = this.visitForm.visitCategory.value?.toLowerCase() || "";
    runInAction(() => { this.isCalculatingStatus = true; });
    try {
      if (category === "anc") {
        this.prefillGestationalAgeInStatus(force);
      } else if (category === "pnc") {
        this.prefillPostnatalAgeInStatus(force);
      }
    } finally {
      // Small delay to make it visible and ensure all sets are processed
      setTimeout(() => {
        runInAction(() => { this.isCalculatingStatus = false; });
      }, 300);
    }
  }

  prefillGestationalAgeInStatus(force: boolean = false) {
    if (!this.pregnancyData) return;

    // Prefill only if status is empty OR it's already a GA string
    // This allows auto-updating when visitDate changes, but doesn't overwrite manual notes
    const currentStatus = this.visitForm.status.value.trim();
    const isGAPattern = /^\d+w\s\d+d$/.test(currentStatus) || currentStatus === "-" || currentStatus === "";

    if (!isGAPattern && !force) return;

    const visitDate = this.visitForm.visitDate.value || new Date();
    let ga = "";

    const { scanEDD, eddDate, lmpDate } = this.pregnancyData;

    if (scanEDD) {
      ga = calculateGestationalAgeFromEDD(scanEDD, visitDate);
    } else if (eddDate) {
      ga = calculateGestationalAgeFromEDD(eddDate, visitDate);
    } else if (lmpDate) {
      ga = calculateGestationalAge(lmpDate, visitDate);
    }

    if (ga && ga !== "-" && ga !== "") {
      this.visitForm.status.set(ga);
    }
  }

  prefillPostnatalAgeInStatus(force: boolean = false) {
    if (!this.pregnancyData) return;

    // Prefill only if status is empty OR it's already a postnatal string
    const currentStatus = this.visitForm.status.value.trim();
    const isPostnatalPattern = /days?$/.test(currentStatus) || currentStatus === "-" || currentStatus === "";

    if (!isPostnatalPattern && !force) return;

    const visitDate = this.visitForm.visitDate.value || new Date();
    const { endDate, outCome } = this.pregnancyData;

    // Only calculate if outcome is Delivery
    if (outCome?.toLowerCase() === "delivery" && endDate) {
      const pncAge = calculatePostnatalAge(endDate, visitDate);
      if (pncAge && pncAge !== "-") {
        this.visitForm.status.set(pncAge);
      }
    }
  }

  // ============ API: ADD CONSULTATION (API 1) - FIXED ============

  private async addConsultationRecord(): Promise<boolean> {
    logger.info("=== Starting addConsultation ===");

    const isValid = this.validateForm();
    if (!isValid) {
      logger.error("Form validation failed, aborting save");
      return false;
    }

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    // Only include prescriptions that have a medicine name (required field)
    const prescriptions: PrescriptionData[] = this.prescriptionStore.getPrescriptionsForAPI(
      this.currentPatientId || undefined,
      this.visitForm.visitNumber.value ? Number(this.visitForm.visitNumber.value) : null
    ).map(p => ({
      ...p,
      doctorId: this.visitForm.seenByUserId || 0,
      medIntakeTiming: MedicineTiming.getLabel(p.medIntakeTiming),
      visitType: this.visitForm.visitCategory.value || "Anc",
    }));

    // Only include investigations if there's actual content
    const investigations: InvestigationData[] = [];
    const hasLabTests = this.labsScans.labTests.value.trim() !== "";
    const hasScans = this.labsScans.scansImaging.value.trim() !== "";

    if (hasLabTests || hasScans) {
      investigations.push({
        test: hasLabTests ? this.labsScans.labTests.value.trim() : "",
        scans: hasScans ? this.labsScans.scansImaging.value.trim() : "",
        // id: this.labsScans.investigationId || undefined, // 13Dec2025 - Bindu Sending id if data exists
        id: this.labsScans.investigationId || null, // 13Dec2025 - Bindu Sending id if data exists
        patientId: this.currentPatientId || undefined,
        doctorId: this.visitForm.seenByUserId || 0
      });
    }

    logger.debug("=== Follow Up Date: ", this.nextAppointment.followUpDate.value?.toString());
    const localFollowUpDate = this.nextAppointment.followUpDate.value ? formatLocalDateIso(this.nextAppointment.followUpDate.value) : undefined;
    logger.debug("=== Local Follow Up Date: ", localFollowUpDate);

    // Use visitApptStore for apptId and completeAppt
    // When apptId is null, completeAppt should also be null (domain-oriented)
    const apptId: string | null = this.getLinkedApptIdForSave();
    const completeAppt: boolean | null = apptId ? this.visitApptStore.completeApptOnSave : null;

    const requestBody: CreateConsultationRequest = {
      visitHistoryId: 0,
      visitId: Number(this.visitForm.visitNumber.value) || 0,
      parentVisitId: this.parentVisitId,
      visitCategory: this.visitForm.visitType.value || "",
      visitType: this.visitForm.visitCategory.value || "",
      patientId: this.currentPatientId || "",
      doctorId: this.visitForm.seenByUserId || 0,
      visitDate: formatLocalDateTimeIso(this.visitForm.visitDate.value || new Date()),
      symptoms: this.visitForm.symptoms.value,
      diagnosis: this.visitForm.diagnosis.value,
      complaints: this.visitForm.chiefComplaints.value,
      risks: this.visitForm.risks.value,
      planOfManagement: this.visitForm.planOfManagement.value,
      doctorPrivateNotes: this.visitForm.doctorNotes.value,
      visitTime: this.formatTimeTo24h(this.visitForm.visitTime.value),
      followUpInstructions: this.nextAppointment.instructionsForNextVisit.value || "",
      followUpMode: this.nextAppointment.nextVisitMode.value || "",
      followUpUnit: this.nextAppointment.followUpType.value || "",
      followUpValue: Number(this.nextAppointment.followUpValue.value) || 0,
      paymentStatus: "Pending",
      paymentAmount: 0,
      followUpDate: localFollowUpDate,
      patientStatus: this.visitForm.status.value || "",
      consultationMode: this.visitForm.consultationMode.value || "",
      branchId: this.visitForm.branch.value || 0,
      prescriptions: prescriptions,
      investigations: investigations,
      apptId: apptId,
      completeAppt: completeAppt
    };

    logger.info("Creating consultation with data:", requestBody);

    let toastId: string | number | null = null;
    try {
      toastId = loadingToast("Saving consultation...");
      const result = await createConsultation(requestBody);

      if (result.isError()) {
        const appError = toAppError(result.error);
        runInAction(() => {
          this.submitState = DataState.error(appError);
        });
        logger.error(" Error adding consultation:", appError);
        errorToast(appError.message, {
          description: appError.description,
          id: toastId,
        });
        return false;
      }

      if (!result.data) {
        const appError = toAppError(new Error("No data received from server"));
        runInAction(() => {
          this.submitState = DataState.error(appError);
        });
        errorToast(appError.message, {
          description: appError.description,
          id: toastId,
        });
        return false;
      }

      const savedConsultation = result.data;
      logger.info(" Consultation saved successfully:", savedConsultation);

      runInAction(() => {
        // Add to lists
        this.allConsultations.unshift(savedConsultation);
        this.submitState = DataState.data(undefined);
      });

      successToast("Consultation added successfully", { id: toastId });
      return true;
    } catch (error) {
      const appError = toAppError(error);
      logger.error("Error during consultation save:", appError);
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      errorToast(appError.message, {
        description: appError.description,
        id: toastId ?? undefined,
      });
      return false;
    }
  }

  private async updateConsultationRecord(): Promise<boolean> {
    if (!this.editingConsultationId) {
      logger.error("No consultation selected for editing");
      errorToast("No consultation selected for editing");
      return false;
    }

    const isValid = this.validateForm();
    if (!isValid) {
      return false;
    }

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    // Only include prescriptions that have a medicine name (required field)
    const prescriptions: PrescriptionData[] = this.prescriptionStore.getPrescriptionsForAPI(
      this.currentPatientId || undefined,
      this.visitForm.visitNumber.value ? Number(this.visitForm.visitNumber.value) : null
    ).map(p => ({
      ...p,
      doctorId: this.visitForm.seenByUserId || 0,
      medIntakeTiming: MedicineTiming.getLabel(p.medIntakeTiming),
      visitType: this.visitForm.visitCategory.value || "Anc",
    }));

    // Only include investigations if there's actual content
    const investigations: InvestigationData[] = [];
    const hasLabTests = this.labsScans.labTests.value.trim() !== "";
    const hasScans = this.labsScans.scansImaging.value.trim() !== "";

    if (hasLabTests || hasScans) {
      investigations.push({
        test: hasLabTests ? this.labsScans.labTests.value.trim() : "",
        scans: hasScans ? this.labsScans.scansImaging.value.trim() : "",
        // id: this.labsScans.investigationId || undefined, // 13Dec2025 - Bindu set id
        id: this.labsScans.investigationId || null, // 13Dec2025 - Bindu set id
        patientId: this.currentPatientId || undefined,
        doctorId: this.visitForm.seenByUserId || 0
      });
    }

    // Use visitApptStore for apptId and completeAppt
    // When apptId is null, completeAppt should also be null (domain-oriented)
    const apptId: string | null = this.getLinkedApptIdForSave();
    const completeAppt: boolean | null = apptId ? this.visitApptStore.completeApptOnSave : null;

    // Build request body directly from current form state
    const requestBody: UpdateConsultationRequest = {
      visitHistoryId: Number(this.editingConsultationId),
      visitId: Number(this.visitForm.visitNumber.value),
      parentVisitId: this.parentVisitId,
      visitCategory: this.visitForm.visitType.value || "",
      visitType: this.visitForm.visitCategory.value || "",
      patientId: this.currentPatientId || "",
      doctorId: this.visitForm.seenByUserId || 0, // Backend will set this from session
      visitDate: formatLocalDateTimeIso(this.visitForm.visitDate.value || new Date()),
      symptoms: this.visitForm.symptoms.value,
      diagnosis: this.visitForm.diagnosis.value,
      complaints: this.visitForm.chiefComplaints.value,
      risks: this.visitForm.risks.value,
      planOfManagement: this.visitForm.planOfManagement.value,
      doctorPrivateNotes: this.visitForm.doctorNotes.value,
      visitTime: this.formatTimeTo24h(this.visitForm.visitTime.value),
      followUpInstructions: this.nextAppointment.instructionsForNextVisit.value || "",
      followUpMode: this.nextAppointment.nextVisitMode.value || "",
      followUpUnit: this.nextAppointment.followUpType.value || "",
      followUpValue: Number(this.nextAppointment.followUpValue.value) || 0,
      paymentStatus: "Pending",
      paymentAmount: 0,
      followUpDate: this.nextAppointment.followUpDate.value
        ? formatLocalDateIso(this.nextAppointment.followUpDate.value)
        : undefined,
      patientStatus: this.visitForm.status.value || "",
      consultationMode: this.visitForm.consultationMode.value || "",
      branchId: this.visitForm.branch.value || 0,
      prescriptions: prescriptions,
      investigations: investigations,
      apptId: apptId,
      completeAppt: completeAppt
    };


    logger.info(`Updating consultation ${this.editingConsultationId} with data:`, requestBody);

    let toastId: string | number | null = null;
    try {
      toastId = loadingToast("Updating consultation...");
      const result = await updateConsultation(
        this.currentPatientId || "",
        Number(this.visitForm.visitNumber.value),
        requestBody
      );

      if (result.isError()) {
        const appError = toAppError(result.error);
        runInAction(() => {
          this.submitState = DataState.error(appError);
        });
        logger.error(" Error updating consultation:", appError);
        errorToast(appError.message, {
          description: appError.description,
          id: toastId,
        });
        return false;
      }

      if (!result.data) {
        const appError = toAppError(new Error("No data received from server"));
        runInAction(() => {
          this.submitState = DataState.error(appError);
        });
        errorToast(appError.message, {
          description: appError.description,
          id: toastId,
        });
        return false;
      }

      const updatedConsultation = result.data;
      logger.info(" Consultation updated successfully:", updatedConsultation);

      runInAction(() => {
        // Update item in allConsultations list
        const index = this.allConsultations.findIndex(c => c.visitHistoryId === updatedConsultation.visitHistoryId);
        if (index !== -1) {
          this.allConsultations[index] = updatedConsultation;
        }

        // Capture the new state as baseline for detecting future changes
        this.form.captureInitialState();
        this.submitState = DataState.data(undefined);
      });

      successToast("Consultation updated successfully", { id: toastId });

      // Return to list or detailed view
      this.exitFormMode();

      return true;
    } catch (error) {
      const appError = toAppError(error);
      logger.error("Error during consultation update:", appError);
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      errorToast(appError.message, {
        description: appError.description,
        id: toastId ?? undefined,
      });
      return false;
    }
  }

  /**
   * Converts a 12-hour time string (e.g., "10:54 AM") to 24-hour format (e.g., "10:54")
   * as expected by the backend java.time.LocalTime.
   */
  private formatTimeTo24h(time12h: string): string {
    if (!time12h) return "";
    const match = time12h.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return time12h;

    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const modifier = match[3].toUpperCase();

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  // ============ PAGINATION ============
  // Methods moved to top
}
