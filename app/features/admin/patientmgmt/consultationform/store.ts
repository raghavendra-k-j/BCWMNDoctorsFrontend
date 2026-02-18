import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { action, makeAutoObservable, observable, reaction } from "mobx";
import type { SessionStore } from "@/features/session/store";
import type { AppStore } from "@/features/app-shell/store";
import { composeRules } from "@/core/validation/validator";
import { toast } from "sonner";
import {
  buildMedicineNameValidator,
  buildDoseValidator,
  buildMedIntakeTimingValidator,
  buildFrequencyValidator,
  buildDurationValidator,
  buildRouteValidator,
  buildInstructionsValidator
} from "@/domain/validation/consultform-validation";
import { VisitFormStore } from "./visitform/store";
import { LabsScansStore } from "./labsscans/store";
import { NextAppointmentStore } from "./nextappointment/store";

// Import services
import {
  createConsultation,
  updateConsultation,
  fetchVisitNumber,
  fetchConsultationByVisitId,
  fetchAllConsultations,
  fetchAppointmentId,
} from "./services";
import { getObstetricSummary } from "@/features/common/obs-history/api/services/services";
import { getPregnancyByPatientId } from "../currentpregnancy/service";
import { generateConsultationPrintHTML } from "./print-utils";
import dayjs from "dayjs";
import { printWithIframe } from "@/features/shared/utils/print-iframe-helper";

// Import models
import type {
  ConsultationRecord,
  PrescriptionData,
  AppointmentDetails,
  InvestigationData,
  CreateConsultationRequest,
  UpdateConsultationRequest,
} from "./model";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { GynacService } from "../gynac/api/services/services";
import {
  calculateGestationalAge,
  calculateGestationalAgeFromEDD,
  calculatePostnatalAge
} from "@/calculations/pregnancy";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";
import { formatLocalDateIso, formatLocalDateTimeIso } from "@/core/utils/date-fmt";

// ============ INTERFACES ============

export interface PrescriptionRow {
  id: number | null; // 13Dec2025 - Bindu For Existing - Number is passed, New - null
  medicineName: FieldState<string>;
  medIntakeTiming: FieldState<string>;
  dose: FieldState<string>;
  frequency: FieldState<string>;
  duration: FieldState<string>;
  route: FieldState<string>;
  instructions: FieldState<string>;
}

type FormMode = "view" | "add" | "edit";

// Re-export types for convenience
export type { ConsultationRecord, PrescriptionData, AppointmentDetails, InvestigationData };

// ============ STORE CLASS ============

export class ConsultationFormStore {
  form = new FieldsController();
  sessionStore: SessionStore;
  appStore: AppStore;

  // Form Fields
  // Sub-stores
  visitForm: VisitFormStore;
  labsScans: LabsScansStore;
  nextAppointment: NextAppointmentStore;

  // Shortcuts for backward compatibility or ease of access if needed
  // (Ideally UI should bind to store.visitForm.visitNumber)

  // Prescription Management

  // Prescription Management
  prescriptionsList: PrescriptionRow[] = [];
  prescriptionForm = new FieldsController();
  prescriptionModalFields: Partial<PrescriptionRow> = {};
  prescriptionModalSaveState: DataState<void> = DataState.init();

  // Data
  // consultations: ConsultationRecord[] = []; // Converted to computed
  allConsultations: ConsultationRecord[] = [];
  currentPatientId: string | null = null;
  currentAppointmentId: number | null = null;
  searchQuery: string = "";

  // Pagination
  currentPage = 1;
  pageSize = 10;
  // totalItems = 0; // Converted to computed

  // UI State
  mode: FormMode = "view";
  editingConsultationId: string | null = null;
  selectedItems: Set<number> = new Set();


  // Pregnancy Data (for header display)
  pregnancyData: {
    lmpDate: string | null;
    eddDate: string | null;
    scanEDD: string | null;
    endDate: string | null;
    outCome: string | null;
  } | null = null;
  pregnancyLoadState: DataState<void> = DataState.init();

  // Previous Visit Data (for sidebar display)
  previousVisitData: ConsultationRecord | null = null;
  previousVisitLoadState: DataState<ConsultationRecord> = DataState.init();


  // Load States
  // Load States
  loadState: DataState<void> = DataState.init();
  visitNumberLoadState: DataState<void> = DataState.init();
  appointmentLoadState: DataState<void> = DataState.init();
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

  constructor(sessionStore: SessionStore, appStore: AppStore) {
    this.sessionStore = sessionStore;
    this.appStore = appStore;
    makeAutoObservable(this, {
      loadState: observable.ref,
      visitNumberLoadState: observable.ref,
      appointmentLoadState: observable.ref,
      submitState: observable.ref,
      prescriptionModalSaveState: observable.ref,
      selectedItems: observable,
      toggleItemSelection: action,
      selectAllItems: action,
      clearSelection: action,
      printSelectedConsultations: action
    });
    this.visitForm = new VisitFormStore(this.form, this.sessionStore);
    this.labsScans = new LabsScansStore(this.form);
    this.nextAppointment = new NextAppointmentStore(this.form, () => this.visitForm.visitDate.value);

    this.initFields();
    this.initializePrescriptionModalFields();
    this.setupReactions();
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
      toast.error("Failed to load visit number");
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No visit number received"));
      runInAction(() => {
        this.visitNumberLoadState = DataState.error(appError);
      });
      toast.error("Failed to load visit number");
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

  // ============ API: FETCH APPOINTMENT ID (API 6) ============

  async fetchAppointmentIdForPatient(patientId: string): Promise<number | null> {
    runInAction(() => {
      this.appointmentLoadState = DataState.loading();
    });

    const result = await fetchAppointmentId(patientId);

    if (result.isError()) {
      const appError = toAppError(result.error);
      runInAction(() => {
        this.appointmentLoadState = DataState.error(appError);
      });
      logger.error("Error fetching appointment ID:", appError);
      // toast.error("Failed to load appointment details");
      return null;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No appointment data received"));
      runInAction(() => {
        this.appointmentLoadState = DataState.error(appError);
      });
      // toast.error("Failed to load appointment details");
      return null;
    }

    runInAction(() => {
      this.currentAppointmentId = result.data!.appointmentId;
      this.appointmentLoadState = DataState.data(undefined);
    });
    logger.info("Appointment ID loaded:", this.currentAppointmentId);

    return this.currentAppointmentId;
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
      logger.error("❌ Error loading consultation:", appError);

      // Show user-friendly error
      if (appError.message.includes("500")) {
        toast.error("Server error while loading consultation. The data may be incomplete.");
      } else if (appError.message.includes("404")) {
        toast.error("Consultation not found.");
      } else {
        toast.error("Failed to load consultation details");
      }
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No consultation data received"));
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      toast.error("Failed to load consultation details");
      return;
    }

    const consultationData = result.data;
    logger.info("✅ Consultation loaded successfully from API 4:", consultationData);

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
      toast.error("Failed to load consultations");
      return;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No consultations data received"));
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      toast.error("Failed to load consultations");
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
        runInAction(() => {
          this.pregnancyLoadState = DataState.error(result.error);
          this.pregnancyData = null;
        });
        logger.warn("Failed to load pregnancy data:", result.error);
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
        runInAction(() => {
          this.previousVisitLoadState = DataState.error(result.error);
          this.previousVisitData = null;
        });
        logger.warn("Failed to load previous visit data:", result.error);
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

  // ============ PRESCRIPTION MANAGEMENT ============
  initializePrescriptionModalFields() {
    this.prescriptionModalFields = {
      medicineName: this.prescriptionForm.field<string>("medicineName", "", {
        validator: buildMedicineNameValidator({ label: "Medicine Name" })
      }),
      dose: this.prescriptionForm.field<string>("dose", "", {
        validator: buildDoseValidator({ label: "Dose" })
      }),
      medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming", "", {
        validator: buildMedIntakeTimingValidator({ label: "Medicine Intake Timing" })
      }),
      frequency: this.prescriptionForm.field<string>("frequency", "", {
        validator: buildFrequencyValidator({ label: "Frequency" })
      }),
      duration: this.prescriptionForm.field<string>("duration", "", {
        validator: buildDurationValidator({ label: "Duration" })
      }),
      route: this.prescriptionForm.field<string>("route", "", {
        validator: buildRouteValidator({ label: "Route" })
      }),
      instructions: this.prescriptionForm.field<string>("instructions", "", {
        validator: buildInstructionsValidator({ label: "Instructions" })
      })
    };

    this.prescriptionForm.captureInitialState();
  }


  populatePrescriptionModalFields(row: PrescriptionRow) {
    if (this.prescriptionModalFields.medicineName) {
      this.prescriptionModalFields.medicineName.set(row.medicineName.value);
    }
    if (this.prescriptionModalFields.dose) {
      this.prescriptionModalFields.dose.set(row.dose.value);
    }
    if (this.prescriptionModalFields.medIntakeTiming) {
      this.prescriptionModalFields.medIntakeTiming.set(row.medIntakeTiming.value);
    }
    if (this.prescriptionModalFields.frequency) {
      this.prescriptionModalFields.frequency.set(row.frequency.value);
    }
    if (this.prescriptionModalFields.duration) {
      this.prescriptionModalFields.duration.set(row.duration.value);
    }
    if (this.prescriptionModalFields.route) {
      this.prescriptionModalFields.route.set(row.route.value);
    }
    if (this.prescriptionModalFields.instructions) {
      this.prescriptionModalFields.instructions.set(row.instructions.value);
    }

    this.prescriptionForm.captureInitialState();
  }

  resetPrescriptionModalFields() {
    if (this.prescriptionModalFields.medicineName) {
      this.prescriptionModalFields.medicineName.set("");
    }
    if (this.prescriptionModalFields.dose) {
      this.prescriptionModalFields.dose.set("");
    }
    if (this.prescriptionModalFields.medIntakeTiming) {
      this.prescriptionModalFields.medIntakeTiming.set("");
    }
    if (this.prescriptionModalFields.frequency) {
      this.prescriptionModalFields.frequency.set("");
    }
    if (this.prescriptionModalFields.duration) {
      this.prescriptionModalFields.duration.set("");
    }
    if (this.prescriptionModalFields.route) {
      this.prescriptionModalFields.route.set("");
    }
    if (this.prescriptionModalFields.instructions) {
      this.prescriptionModalFields.instructions.set("");
    }

    this.prescriptionForm.captureInitialState();
  }

  get hasUnsavedPrescriptionModalChanges(): boolean {
    return this.prescriptionForm.hasChanges;
  }

  validatePrescriptionModalForm(): boolean {
    const isFormValid = this.prescriptionForm.validateForm();
    if (!isFormValid) {
      const errors = this.prescriptionForm.getErrors();
      const errorMessages = Object.values(errors);

      logger.error("Prescription form validation failed", errors);

      if (errorMessages.length > 0) {
        // Display the first few errors to avoid flooding the toast
        const displayMsg = errorMessages.length > 1
          ? `${errorMessages[0]} (+${errorMessages.length - 1} more errors)`
          : errorMessages[0];

        toast.error(`Validation Failed: ${displayMsg}`);
      } else {
        toast.error("Please fix validation errors before saving");
      }
      return false;
    }
    return true;
  }

  async savePrescriptionModalData(editingIndex: number | null = null): Promise<boolean> {
    if (!this.validatePrescriptionModalForm()) {
      return false;
    }
    runInAction(() => {
      this.prescriptionModalSaveState = DataState.loading();
    });
    // this.prescriptionModalSaveState.isLoading = true;
    // this.prescriptionModalSaveState.isError = false;

    // 13Dec2025 - Bindu Fetch Pres ID - if existing row is editing
    let existingPrescriptionId: number | null = null;
    if (editingIndex !== null && editingIndex >= 0) {
      existingPrescriptionId = this.prescriptionsList[editingIndex].id
    }

    try {
      const prescriptionRow: PrescriptionRow = {
        // 13Dec2025 - Bindu Assigning id for the presc row to send to request body 
        id: existingPrescriptionId !== null ? existingPrescriptionId : this.prescriptionModalFields.id || null,
        medicineName: this.prescriptionForm.field<string>("medicineName_saved_" + Date.now(), this.prescriptionModalFields.medicineName?.value || ""),
        dose: this.prescriptionForm.field<string>("dose_saved_" + Date.now(), this.prescriptionModalFields.dose?.value || ""),
        medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming_saved_" + Date.now(), this.prescriptionModalFields.medIntakeTiming?.value || ""),
        frequency: this.prescriptionForm.field<string>("frequency_saved_" + Date.now(), this.prescriptionModalFields.frequency?.value || ""),
        duration: this.prescriptionForm.field<string>("duration_saved_" + Date.now(), this.prescriptionModalFields.duration?.value || ""),
        route: this.prescriptionForm.field<string>("route_saved_" + Date.now(), this.prescriptionModalFields.route?.value || ""),
        instructions: this.prescriptionForm.field<string>("instructions_saved_" + Date.now(), this.prescriptionModalFields.instructions?.value || "")
      };

      runInAction(() => {
        if (editingIndex !== null && editingIndex >= 0) {
          this.prescriptionsList[editingIndex] = prescriptionRow;
          toast.success("Prescription updated successfully");
        } else {
          this.prescriptionsList.push(prescriptionRow);
          toast.success("Prescription added successfully");
        }
        this.prescriptionModalSaveState = DataState.data(undefined);
      });

      this.resetPrescriptionModalFields();

      return true;
    } catch (error) {
      const appError = toAppError(error);
      runInAction(() => {
        this.prescriptionModalSaveState = DataState.error(appError);
      });
      logger.error("Error saving prescription:", appError);
      toast.error("Failed to save prescription. Please try again.");
      return false;
    }
  }

  removePrescription(index: number) {
    if (index >= 0 && index < this.prescriptionsList.length) {
      this.prescriptionsList.splice(index, 1);
      toast.success("Prescription removed successfully");
    }
  }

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
      toast.error("Cannot print: Patient ID missing");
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
        toast.error("No valid consultations found to print");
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

      runInAction(() => { this.loadState = DataState.data(undefined); });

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
        this.appStore.logoPath
      );

      // Print using iframe
      printWithIframe(html);
    } catch (error) {
      console.error("Batch print error", error);
      toast.error("An error occurred while printing");
      runInAction(() => { this.loadState = DataState.error(toAppError(error)); });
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

  enterAddMode() {
    this.mode = "add";
    this.editingConsultationId = null;
    this.resetForm();
    this.resetForm();
    this.updateFollowUpDateValidator();
    this.prefillGestationalAgeInStatus();


    if (this.currentPatientId) {
      this.fetchVisitNumberForPatient(this.currentPatientId);
      this.fetchAppointmentIdForPatient(this.currentPatientId);
    }
  }

  enterEditMode(consultationId: string) {
    if (!this.currentPatientId) {
      toast.error("Patient ID not found");
      return;
    }

    logger.info("=== Entering edit mode ===");
    logger.info("Consultation ID:", consultationId);

    const consultation = this.allConsultations.find(
      c => c.visitHistoryId === Number(consultationId) || c.visitId === Number(consultationId)
    );

    if (!consultation) {
      logger.error("Consultation not found in allConsultations array");
      toast.error("Consultation not found. Please try again.");
      return;
    }

    if (!consultation.visitId) {
      logger.error("visitId is missing from consultation data");
      toast.error("Invalid consultation data");
      return;
    }

    this.mode = "edit";
    this.editingConsultationId = String(consultation.visitHistoryId || consultation.visitId);
    this.updateFollowUpDateValidator();

    this.loadConsultationByVisitHistoryId(this.currentPatientId, consultation.visitId);
  }

  exitFormMode() {
    this.mode = "view";
    this.editingConsultationId = null;
    this.resetForm();
    this.updateFollowUpDateValidator();
  }

  // ============ FORM OPERATIONS ============

  private populateForm(consultation: ConsultationRecord) {
    this.visitForm.populate(consultation);
    this.labsScans.populate(consultation);
    this.nextAppointment.populate(consultation);

    // Original logic for prescriptions list:

    this.prescriptionsList = [];
    if (consultation.prescriptions && Array.isArray(consultation.prescriptions) && consultation.prescriptions.length > 0) {
      consultation.prescriptions.forEach((prescription, index) => {
        const prescriptionRow: PrescriptionRow = {
          id: prescription.id || null, // 13Dec2025 - Bindu If existing pres row - save id from API response to modal
          medicineName: this.prescriptionForm.field<string>("medicineName_loaded_" + index + "_" + Date.now(), prescription.medName || ""),
          dose: this.prescriptionForm.field<string>("dose_loaded_" + index + "_" + Date.now(), prescription.dose || ""),
          medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming_loaded_" + index + "_" + Date.now(), MedicineTiming.getValueFromLabel(prescription.medIntakeTiming || "")),
          frequency: this.prescriptionForm.field<string>("frequency_loaded_" + index + "_" + Date.now(), prescription.frequency || ""),
          duration: this.prescriptionForm.field<string>("duration_loaded_" + index + "_" + Date.now(), prescription.duration || ""),
          route: this.prescriptionForm.field<string>("route_loaded_" + index + "_" + Date.now(), ""),
          instructions: this.prescriptionForm.field<string>("instructions_loaded_" + index + "_" + Date.now(), prescription.instructions || "")
        };
        this.prescriptionsList.push(prescriptionRow);
      });
    }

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

    this.form.captureInitialState();
    this.form.captureInitialState();
    logger.info("Form populated with consultation data");
  }

  resetForm() {
    this.visitForm.reset();
    this.labsScans.reset();
    this.nextAppointment.reset();

    this.prescriptionsList = [];
    this.resetPrescriptionModalFields();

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
      const errorMessages = Object.values(errors);

      logger.error("Form validation failed", errors);

      if (errorMessages.length > 0) {
        // Display the first few errors to avoid flooding the toast
        const displayMsg = errorMessages.length > 1
          ? `${errorMessages[0]} (+${errorMessages.length - 1} more errors)`
          : errorMessages[0];

        toast.error(`Validation Failed: ${displayMsg}`);
      } else {
        toast.error("Please fix validation errors before saving");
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
      logger.info("✅ Save successful, reloading consultations list");
      await this.loadConsultations(this.currentPatientId);
    }

    return success;
  }

  async printSingleConsultation(visitId: number) {
    if (!this.currentPatientId) {
      toast.error("Cannot print: Patient ID missing");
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
          toast.error("Failed to load consultation details for printing");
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

      runInAction(() => { this.loadState = DataState.data(undefined); });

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
        this.appStore.logoPath
      );

      // 4. Print using iframe
      printWithIframe(html);
    } catch (error) {
      console.error("Print error", error);
      toast.error("An error occurred while printing");
      runInAction(() => { this.loadState = DataState.error(toAppError(error)); });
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
    const isPostnatalPattern = /postnatal$/.test(currentStatus) || currentStatus === "-" || currentStatus === "";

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

    if (!this.currentAppointmentId && this.currentPatientId) {
      logger.info("Appointment ID not found, fetching...");
      await this.fetchAppointmentIdForPatient(this.currentPatientId);
    }

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    // Only include prescriptions that have a medicine name (required field)
    const prescriptions: PrescriptionData[] = this.prescriptionsList
      .filter(p => p.medicineName.value.trim() !== "")
      .map(p => ({
        // id: p.id || undefined, // 13Dec2025 - Bindu set pres id
        id: p.id || null, // 13Dec2025 - Bindu set pres id
        patientId: this.currentPatientId || undefined,
        doctorId: this.visitForm.seenByUserId || 0,
        medName: p.medicineName.value.trim(),
        dose: p.dose.value.trim(),
        medIntakeTiming: MedicineTiming.getLabel(p.medIntakeTiming.value.trim()),
        frequency: p.frequency.value.trim(),
        duration: p.duration.value.trim(),
        instructions: p.instructions.value.trim(),
        visitType: "Anc",

        //     medName: p.medicineName.value,
        // dose: p.dose.value,
        // medIntakeTiming: p.medIntakeTiming.value.toUpperCase(),
        // frequency: p.frequency.value,
        // duration: p.duration.value,
        // instructions: p.instructions.value,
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

    // logger.debug("=== Follow Up Date: ", this.nextAppointment.followUpDate.value?.toString());
    // logger.debug("=== Follow Up Date Time: ", formatLocalDateTimeIso(this.nextAppointment.followUpDate.value))
    // const localFollowUpDate = formatLocalDateIso(this.nextAppointment.followUpDate.value);
    // logger.debug("=== Local Follow Up Date: ", localFollowUpDate);
    // const dayJsFollowUpDate = dayjs(localFollowUpDate).format("YYYY-MM-DD");
    // logger.debug("=== DayJs Follow Up Date: ", dayJsFollowUpDate);

    const requestBody: CreateConsultationRequest = {
      visitHistoryId: 0,
      visitId: Number(this.visitForm.visitNumber.value) || 0,
      appointmentId: this.currentAppointmentId || null,
      visitCategory: this.visitForm.visitType.value || "",
      visitType: this.visitForm.visitCategory.value || "",
      patientId: this.currentPatientId || "",
      doctorId: this.visitForm.seenByUserId || 0,
      visitDate: new Date().toISOString(),
      symptoms: this.visitForm.symptoms.value,
      diagnosis: this.visitForm.diagnosis.value,
      complaints: this.visitForm.chiefComplaints.value,
      risks: this.visitForm.risks.value,
      planOfManagement: this.visitForm.planOfManagement.value,
      doctorPrivateNotes: this.visitForm.doctorNotes.value,
      visitTime: this.formatTimeTo24h(this.visitForm.visitTime.value),
      followUpInstructions: this.nextAppointment.instructionsForNextVisit.value,
      followUpMode: this.nextAppointment.nextVisitMode.value,
      followUpUnit: this.nextAppointment.followUpType.value,
      followUpValue: Number(this.nextAppointment.followUpValue.value) || 0,
      paymentStatus: "Pending",
      paymentAmount: 0,
      followUpDate: this.nextAppointment.followUpDate.value
        ? dayjs(this.nextAppointment.followUpDate.value).format("YYYY-MM-DD")
        : undefined,
      patientStatus: this.visitForm.status.value || undefined,
      prescriptions: prescriptions,
      investigations: investigations
    };

    logger.info("Creating consultation with data:", requestBody);

    const result = await createConsultation(requestBody);

    if (result.isError()) {
      const appError = toAppError(result.error);
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      logger.error("❌ Error adding consultation:", appError);
      toast.error("Failed to add consultation. Please try again.");
      return false;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No data received from server"));
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      toast.error("Failed to add consultation. Please try again.");
      return false;
    }

    const savedConsultation = result.data;
    logger.info("✅ Consultation saved successfully:", savedConsultation);

    runInAction(() => {
      // Add to lists
      this.allConsultations.unshift(savedConsultation);
      // this.consultations.unshift(savedConsultation); // Computed
      // this.totalItems = this.consultations.length; // Computed

      this.submitState = DataState.data(undefined);
    });

    // Exit form mode to return to view
    // this.exitFormMode();

    toast.success("Consultation added successfully");

    return true;
  }

  private async updateConsultationRecord(): Promise<boolean> {
    if (!this.editingConsultationId) {
      logger.error("No consultation selected for editing");
      toast.error("No consultation selected for editing");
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
    const prescriptions: PrescriptionData[] = this.prescriptionsList
      .filter(p => p.medicineName.value.trim() !== "")
      .map(p => ({
        //  id: p.id || undefined, // 13Dec2025 - Bindu set id 
        id: p.id || null, // 13Dec2025 - Bindu set id 
        patientId: this.currentPatientId || undefined,
        doctorId: this.visitForm.seenByUserId || 0,
        medName: p.medicineName.value.trim(),
        dose: p.dose.value.trim(),
        medIntakeTiming: MedicineTiming.getLabel(p.medIntakeTiming.value.trim()),
        frequency: p.frequency.value.trim(),
        duration: p.duration.value.trim(),
        instructions: p.instructions.value.trim(),
        visitType: "Anc",

        //       medName: p.medicineName.value,
        // dose: p.dose.value,
        // medIntakeTiming: p.medIntakeTiming.value.toUpperCase(),
        // frequency: p.frequency.value,
        // duration: p.duration.value,
        // instructions: p.instructions.value,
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

    // Build request body directly from current form state
    const requestBody: UpdateConsultationRequest = {
      visitHistoryId: Number(this.editingConsultationId),
      visitId: Number(this.visitForm.visitNumber.value),
      appointmentId: this.currentAppointmentId,
      visitCategory: this.visitForm.visitType.value || "",
      visitType: this.visitForm.visitCategory.value || "",
      patientId: this.currentPatientId || "",
      doctorId: this.visitForm.seenByUserId || 0, // Backend will set this from session
      visitDate: new Date().toISOString(),
      symptoms: this.visitForm.symptoms.value,
      diagnosis: this.visitForm.diagnosis.value,
      complaints: this.visitForm.chiefComplaints.value,
      risks: this.visitForm.risks.value,
      planOfManagement: this.visitForm.planOfManagement.value,
      doctorPrivateNotes: this.visitForm.doctorNotes.value,
      visitTime: this.formatTimeTo24h(this.visitForm.visitTime.value),
      followUpInstructions: this.nextAppointment.instructionsForNextVisit.value,
      followUpMode: this.nextAppointment.nextVisitMode.value,
      followUpUnit: this.nextAppointment.followUpType.value,
      followUpValue: Number(this.nextAppointment.followUpValue.value) || 0,
      paymentStatus: "Pending",
      paymentAmount: 0,
      followUpDate: this.nextAppointment.followUpDate.value
        ? dayjs(this.nextAppointment.followUpDate.value).format("YYYY-MM-DD")
        : undefined,
      patientStatus: this.visitForm.status.value || undefined,
      prescriptions: prescriptions,
      investigations: investigations
    };

    logger.info("Updating consultation with data:", requestBody);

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
      logger.error("Error updating consultation:", appError);
      toast.error("Failed to update consultation. Please try again.");
      return false;
    }

    if (!result.data) {
      const appError = toAppError(new Error("No data received from server"));
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      toast.error("Failed to update consultation. Please try again.");
      return false;
    }

    const updatedConsultation = result.data;

    runInAction(() => {
      // Update in allConsultations array
      const allIndex = this.allConsultations.findIndex(
        c => c.visitHistoryId === updatedConsultation.visitHistoryId
      );
      if (allIndex !== -1) {
        this.allConsultations[allIndex] = updatedConsultation;
      }

      // Update in filtered consultations array - Validated: Computed property will handle this automatically
      // const consultIndex = this.consultations.findIndex(
      //   c => c.visitHistoryId === updatedConsultation.visitHistoryId
      // );
      // if (consultIndex !== -1) {
      //   this.consultations[consultIndex] = updatedConsultation;
      // }

      this.submitState = DataState.data(undefined);

      // Capture the new state as baseline for detecting future changes
      this.form.captureInitialState();
    });

    logger.info("Consultation updated successfully:", result.data);
    toast.success("Consultation updated successfully");

    // Start with blank state or detailed view state//3rd-feb-2026(added the exitform)
    this.exitFormMode();

    return true;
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