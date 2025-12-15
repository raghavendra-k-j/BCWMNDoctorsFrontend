import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable, reaction } from "mobx";
import type { SessionStore } from "@/features/session/store";
import { composeRules } from "@/core/validation/validator";
import { toast } from "sonner";
import {
  buildVisitNumberValidator,
  buildVisitTypeValidator,
  buildSeenByValidator,
  buildRisksconsultValidator,
  buildChiefComplaintsValidator,
  buildSymptomsValidator,
  buildDiagnosisValidator,
  buildPlanOfManagementValidator,
  buildPrescriptionsValidator,
  buildDoctorNotesValidator,
  buildLabTestsValidator,
  buildScansImagingValidator,
  buildFollowUpDateValidator,
  buildDoseValidator,
  buildDurationValidator,
  buildFrequencyValidator,
  buildInstructionsValidator,
  buildMedicineNameValidator,
  buildMedIntakeTimingValidator,
  buildRouteValidator
} from "@/domain/validation/consultform-validation";

// Import services
import {
  createConsultation,
  updateConsultation,
  fetchVisitNumber,
  fetchConsultationByVisitId,
  fetchAllConsultations,
  fetchAppointmentId,
} from "./services";

// Import models
import type {
  ConsultationRecord,
  PrescriptionData,
  AppointmentDetails,
  InvestigationData,
  CreateConsultationRequest,
  UpdateConsultationRequest,
} from "./model";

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
  
  // Form Fields
  visitNumber!: FieldState<string>;
  visitType!: FieldState<string>;
  seenBy!: FieldState<string>;
  chiefComplaints!: FieldState<string>;
  symptoms!: FieldState<string>;
  diagnosis!: FieldState<string>;
  risks!: FieldState<string>;
  planOfManagement!: FieldState<string>;
  prescriptions!: FieldState<string>;
  doctorNotes!: FieldState<string>;
  visibleToPatient!: FieldState<boolean>;
  labTests!: FieldState<string>;
  scansImaging!: FieldState<string>;
  followUpDate!: FieldState<Date | null>;
  followUpType!: FieldState<string>;
  followUpValue!: FieldState<string>;
  investigationId: number | null = null;
  
  // Prescription Management
  prescriptionsList: PrescriptionRow[] = [];
  prescriptionForm = new FieldsController();
  prescriptionModalFields: Partial<PrescriptionRow> = {};
  prescriptionModalSaveState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };
  
  // Data
  consultations: ConsultationRecord[] = [];
  allConsultations: ConsultationRecord[] = [];
  currentPatientId: number | null = null;
  currentAppointmentId: number | null = null;
  searchQuery: string = "";
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  
  // UI State
  mode: FormMode = "view";
  editingConsultationId: string | null = null;
  
  // Load States
  loadState = {
    isInit: true,
    isLoading: false,
    isError: false,
    isLoaded: false,
    error: new Error("No error")
  };
  
  visitNumberLoadState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };
  
  appointmentLoadState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };

  get lastVisitId(): number | null {
    const currentVisitNumber = parseInt(this.visitNumber.value);
    
    if (!currentVisitNumber || currentVisitNumber <= 1) {
      return null;
    }
    
    const previousVisitNumber = currentVisitNumber - 1;
    const previousVisit = this.allConsultations.find(
      c => c.visitId === previousVisitNumber
    );
    
    return previousVisit ? previousVisit.visitId : null;
  }

  submitState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };

  private updateFollowUpDateValidator() {
    this.followUpDate = this.form.field<Date | null>("followUpDate", this.followUpDate.value, {
      validator: buildFollowUpDateValidator({ 
        label: "Follow-up Date", 
        mode: this.mode 
      })
    });
  }
  
  private calculateFollowUpDate() {
    const type = this.followUpType.value;
    const valueStr = this.followUpValue.value;
    
    if (type === "date") {
      // Manual mode, do nothing
      return;
    }
    
    if (!valueStr || isNaN(Number(valueStr))) {
      // Invalid input, clear date
      this.followUpDate.set(null);
      return;
    }
    
    const value = parseInt(valueStr, 10);
    const date = new Date();
    
    if (type === "days") {
      date.setDate(date.getDate() + value);
    } else if (type === "weeks") {
      date.setDate(date.getDate() + (value * 7));
    }
    
    this.followUpDate.set(date);
  }
  
  // Filters
  statusFilters: string[] = [];
  fromDate: string = "";
  toDate: string = "";
  
  constructor(sessionStore: SessionStore) {
    this.sessionStore = sessionStore;
    makeAutoObservable(this);
    this.initFields();
    this.initializePrescriptionModalFields();
    this.setupReactions();
  }
  
  // ============ INITIALIZATION ============
  
  private setupReactions() {
    reaction(
      () => this.doctorNotes.value,
      (newValue: string) => {
        if (!newValue || !newValue.trim() && this.visibleToPatient.value) {
          this.visibleToPatient.set(false);
        }
      }
    );
    
    reaction(
      () => [this.followUpType.value, this.followUpValue.value],
      () => {
        this.calculateFollowUpDate();
      }
    );
  }
  
  private initFields() {
    this.visitNumber = this.form.field<string>("visitNumber", "", {
      validator: buildVisitNumberValidator({ label: "Visit Number" })
    });
    
    this.visitType = this.form.field<string>("visitType", "", {
      validator: buildVisitTypeValidator({ label: "Visit Type" })
    });
    
    this.seenBy = this.form.field<string>("seenBy", "", {
      validator: buildSeenByValidator({ label: "Seen By (Doctor)" })
    });
    
    this.chiefComplaints = this.form.field<string>("chiefComplaints", "", {
      validator: buildChiefComplaintsValidator({ label: "Chief Complaints" })
    });
    
    this.symptoms = this.form.field<string>("symptoms", "", {
      validator: buildSymptomsValidator({ label: "Symptoms" })
    });
    
    this.diagnosis = this.form.field<string>("diagnosis", "", {
      validator: buildDiagnosisValidator({ label: "Diagnosis" })
    });
    
    this.risks = this.form.field<string>("risks", "", {
      validator: buildRisksconsultValidator({ label: "Risks" })
    });
    
    this.planOfManagement = this.form.field<string>("planOfManagement", "", {
      validator: buildPlanOfManagementValidator({ label: "Plan of Management" })
    });
    
    this.prescriptions = this.form.field<string>("prescriptions", "", {
      validator: buildPrescriptionsValidator({ label: "Prescriptions" })
    });
    
    this.doctorNotes = this.form.field<string>("doctorNotes", "", {
      validator: buildDoctorNotesValidator({ label: "Doctor Notes" })
    });
    
    this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false, {
      validator: composeRules<boolean>([
        // (value: boolean | null | undefined) => {
        //   const notesValue = this.doctorNotes.value;
        //   if (value && (!notesValue || !notesValue.trim())) {
        //     return "Doctor Notes must be filled before making it visible to patient";
        //   }
        //   return null;
        // }
      ])
    });
    
    this.labTests = this.form.field<string>("labTests", "", {
      validator: buildLabTestsValidator({ label: "Lab Tests" })
    });
    
    this.scansImaging = this.form.field<string>("scansImaging", "", {
      validator: buildScansImagingValidator({ label: "Scans/Imaging" })
    });

    this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
      validator: buildFollowUpDateValidator({ label: "Follow-up Date", mode: "add" })
    });
    
    this.followUpType = this.form.field<string>("followUpType", "", {
      validator: composeRules<string>([])
    });
    
    this.followUpValue = this.form.field<string>("followUpValue", "", {
      validator: composeRules<string>([
        (value) => {
          if (this.followUpType.value !== "date" && value && isNaN(Number(value))) {
            return "Must be a number";
          }
          return null;
        }
      ])
    });
  }
  
  // ============ API: FETCH VISIT NUMBER (API 3) ============
  
  async fetchVisitNumberForPatient(patientId: number): Promise<void> {
    this.visitNumberLoadState.isLoading = true;
    this.visitNumberLoadState.isError = false;
    this.visitNumberLoadState.error = null;
    
    const result = await fetchVisitNumber(patientId);
    
    if (result.isError()) {
      this.visitNumberLoadState.isLoading = false;
      this.visitNumberLoadState.isError = true;
      this.visitNumberLoadState.error = new Error(result.error.message);
      console.error("Error fetching visit number:", result.error);
      toast.error("Failed to load visit number");
      return;
    }
    
    if (!result.data) {
      this.visitNumberLoadState.isLoading = false;
      this.visitNumberLoadState.isError = true;
      this.visitNumberLoadState.error = new Error("No visit number received");
      toast.error("Failed to load visit number");
      return;
    }
    
    this.visitNumber.set(result.data);
    this.visitNumber.validate();
    this.visitNumberLoadState.isLoading = false;
    console.log("Visit number loaded:", result.data);
  }
  
  // ============ API: FETCH APPOINTMENT ID (API 6) ============
  
  async fetchAppointmentIdForPatient(patientId: number): Promise<number | null> {
    this.appointmentLoadState.isLoading = true;
    this.appointmentLoadState.isError = false;
    this.appointmentLoadState.error = null;
    
    const result = await fetchAppointmentId(patientId);
    
    if (result.isError()) {
      this.appointmentLoadState.isLoading = false;
      this.appointmentLoadState.isError = true;
      this.appointmentLoadState.error = new Error(result.error.message);
      console.error("Error fetching appointment ID:", result.error);
      // toast.error("Failed to load appointment details");
      return null;
    }
    
    if (!result.data) {
      this.appointmentLoadState.isLoading = false;
      this.appointmentLoadState.isError = true;
      this.appointmentLoadState.error = new Error("No appointment data received");
      // toast.error("Failed to load appointment details");
      return null;
    }
    
    this.currentAppointmentId = result.data.appointmentId;
    this.appointmentLoadState.isLoading = false;
    console.log("Appointment ID loaded:", this.currentAppointmentId);
    
    return this.currentAppointmentId;
  }
  
  // ============ API: LOAD CONSULTATION BY VISIT ID (API 4) ============
  
  async loadConsultationByVisitHistoryId(patientId: number, visitId: number): Promise<void> {
    this.loadState.isLoading = true;
    this.loadState.isError = false;
    
    console.log("=== API 4: Fetching consultation details ===");
    console.log("Patient ID:", patientId, "Visit ID:", visitId);
    
    const result = await fetchConsultationByVisitId(patientId, visitId);
    
    if (result.isError()) {
      this.loadState.isLoading = false;
      this.loadState.isError = true;
      this.loadState.error = new Error(result.error.message);
      console.error("❌ Error loading consultation:", result.error);
      
      // Show user-friendly error
      if (result.error.message.includes("500")) {
        toast.error("Server error while loading consultation. The data may be incomplete.");
      } else if (result.error.message.includes("404")) {
        toast.error("Consultation not found.");
      } else {
        toast.error("Failed to load consultation details");
      }
      return;
    }
    
    if (!result.data) {
      this.loadState.isLoading = false;
      this.loadState.isError = true;
      this.loadState.error = new Error("No consultation data received");
      toast.error("Failed to load consultation details");
      return;
    }
    
    const consultationData = result.data;
    console.log("✅ Consultation loaded successfully from API 4:", consultationData);
    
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
    
    this.loadState.isLoading = false;
    this.loadState.isLoaded = true;
  }
  
  // ============ API: LOAD ALL CONSULTATIONS (API 5) ============
  
  async loadConsultations(patientId: number): Promise<void> {
    this.currentPatientId = patientId;
    this.loadState.isLoading = true;
    this.loadState.isError = false;
    this.loadState.isInit = false;
    
    const result = await fetchAllConsultations(patientId);
    
    if (result.isError()) {
      this.loadState.isError = true;
      this.loadState.isLoading = false;
      this.loadState.error = new Error(result.error.message);
      console.error("Error loading consultations:", result.error);
      toast.error("Failed to load consultations");
      return;
    }
    
    if (!result.data) {
      this.loadState.isError = true;
      this.loadState.isLoading = false;
      this.loadState.error = new Error("No consultations data received");
      toast.error("Failed to load consultations");
      return;
    }
    
    this.allConsultations = result.data;
    this.consultations = [...this.allConsultations];
    this.totalItems = this.consultations.length;
    
    this.loadState.isLoaded = true;
    this.loadState.isLoading = false;
    console.log("Consultations loaded:", result.data.length, "records");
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
  // initializePrescriptionModalFields() {
  //   this.prescriptionModalFields = {
  //     medicineName: this.prescriptionForm.field<string>("medicineName", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (!value || !value.trim()) {
  //             return "Medicine name is required";
  //           }
  //           if (value.trim().length < 2) {
  //             return "Medicine name must be at least 2 characters";
  //           }
  //           if (value.trim().length > 200) {
  //             return "Medicine name must not exceed 200 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     dose: this.prescriptionForm.field<string>("dose", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 100) {
  //             return "Dose must not exceed 100 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 50) {
  //             return "medIntakeTiming must not exceed 50 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     frequency: this.prescriptionForm.field<string>("frequency", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 100) {
  //             return "Frequency must not exceed 100 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     duration: this.prescriptionForm.field<string>("duration", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 100) {
  //             return "Duration must not exceed 100 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     route: this.prescriptionForm.field<string>("route", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 100) {
  //             return "Route must not exceed 100 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     }),
  //     instructions: this.prescriptionForm.field<string>("instructions", "", {
  //       validator: composeRules<string>([
  //         (value) => {
  //           if (value && value.trim().length > 500) {
  //             return "Instructions must not exceed 500 characters";
  //           }
  //           return null;
  //         }
  //       ])
  //     })
  //   };
    
  //   this.prescriptionForm.captureInitialState();
  // }
  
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
      console.error("Prescription form validation failed");
      toast.error("Please fix validation errors before saving");
      return false;
    }
    return true;
  }
  
  async savePrescriptionModalData(editingIndex: number | null = null): Promise<boolean> {
    if (!this.validatePrescriptionModalForm()) {
      return false;
    }
    
    this.prescriptionModalSaveState.isLoading = true;
    this.prescriptionModalSaveState.isError = false;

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
      
      if (editingIndex !== null && editingIndex >= 0) {
        this.prescriptionsList[editingIndex] = prescriptionRow;
        toast.success("Prescription updated successfully");
      } else {
        this.prescriptionsList.push(prescriptionRow);
        toast.success("Prescription added successfully");
      }
      
      this.prescriptionModalSaveState.isLoading = false;
      this.resetPrescriptionModalFields();
      
      return true;
    } catch (error) {
      this.prescriptionModalSaveState.isLoading = false;
      this.prescriptionModalSaveState.isError = true;
      this.prescriptionModalSaveState.error = error as Error;
      console.error("Error saving prescription:", error);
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
    this.updateFollowUpDateValidator();
    this.seenBy.set(this.sessionStore.adminUser.fullName);
    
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
    
    console.log("=== Entering edit mode ===");
    console.log("Consultation ID:", consultationId);
    
    const consultation = this.allConsultations.find(
      c => c.visitHistoryId === Number(consultationId) || c.visitId === Number(consultationId)
    );
    
    if (!consultation) {
      console.error("Consultation not found in allConsultations array");
      toast.error("Consultation not found. Please try again.");
      return;
    }
    
    if (!consultation.visitId) {
      console.error("visitId is missing from consultation data");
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
    this.visitNumber.set(consultation.visitId?.toString() || "");
    this.visitType.set(consultation.visitCategory || "string");
    this.seenBy.set(consultation.doctorName || "");
    this.chiefComplaints.set(consultation.complaints || "");
    this.symptoms.set(consultation.symptoms || "");
    this.diagnosis.set(consultation.diagnosis || "");
    this.risks.set(consultation.risks || "");
    this.planOfManagement.set(consultation.planOfManagement || "");
    this.doctorNotes.set(consultation.doctorPrivateNotes || "");
    
    if (consultation.followUpDate) {
      try {
        this.followUpDate.set(new Date(consultation.followUpDate));
        // If we have a date, default to "date" mode so it's visible/editable
        this.followUpType.set("date");
      } catch (e) {
        this.followUpDate.set(null);
        this.followUpType.set("");
      }
    } else {
      this.followUpDate.set(null);
      this.followUpType.set("");
    }
    
    this.followUpValue.set("");
    
    this.prescriptionsList = [];
    if (consultation.prescriptions && Array.isArray(consultation.prescriptions) && consultation.prescriptions.length > 0) {
      consultation.prescriptions.forEach((prescription, index) => {
        const prescriptionRow: PrescriptionRow = {
          id: prescription.id || null, // 13Dec2025 - Bindu If existing pres row - save id from API response to modal
          medicineName: this.prescriptionForm.field<string>("medicineName_loaded_" + index + "_" + Date.now(), prescription.medName || ""),
          dose: this.prescriptionForm.field<string>("dose_loaded_" + index + "_" + Date.now(), prescription.dose || ""),
          medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming_loaded_" + index + "_" + Date.now(), prescription.medIntakeTiming || ""),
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
      this.labTests.set(tests || "");
      this.scansImaging.set(scans || "");
      this.investigationId = consultation.investigations[0]?.id || null; // 13Dec2025 - Bindu store inv id to store and update with same id
    } else {
      this.labTests.set("");
      this.scansImaging.set("");
    }
    
    this.form.captureInitialState();
    console.log("Form populated with consultation data");
  }
  
  resetForm() {
    this.visitNumber.set("");
    this.visitType.set("");
    this.seenBy.set(this.sessionStore.adminUser.fullName);
    this.chiefComplaints.set("");
    this.symptoms.set("");
    this.diagnosis.set("");
    this.risks.set("");
    this.planOfManagement.set("");
    this.prescriptions.set("");
    this.doctorNotes.set("");
    this.visibleToPatient.set(false);
    this.labTests.set("");
    this.scansImaging.set("");
    this.followUpDate.set(null);
    this.followUpType.set("");
    this.followUpValue.set("");
    this.investigationId = null; // 13Dec2025 - Bindu Reset inv id

    this.prescriptionsList = [];
    this.resetPrescriptionModalFields();
    
    this.form.captureInitialState();
  }
  
  get hasUnsavedChanges(): boolean {
    return this.form.hasChanges;
  }
  
  get isVisibleToPatientDisabled(): boolean {
    const notesValue = this.doctorNotes.value;
    return !notesValue || !notesValue.trim();
  }
  
  validateForm(): boolean {
    const isFormValid = this.form.validateForm();
    if (!isFormValid) {
      console.error("Form validation failed");
      toast.error("Please fix validation errors before saving");
      return false;
    }
    return true;
  }
  
  // ============ SEARCH & FILTER ============
  
  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.filterConsultations();
  }
  
  setStatusFilters(values: string[]) {
    this.statusFilters = values;
  }
  
  setDateFilters(from: string, to: string) {
    this.fromDate = from;
    this.toDate = to;
  }
  
  private filterConsultations() {
    if (!this.searchQuery.trim()) {
      this.consultations = [...this.allConsultations];
    } else {
      const lowerQuery = this.searchQuery.toLowerCase();
      this.consultations = this.allConsultations.filter(consultation =>
        consultation.doctorId.toString().toLowerCase().includes(lowerQuery) ||
        consultation.visitCategory.toLowerCase().includes(lowerQuery)
      );
    }
    this.totalItems = this.consultations.length;
    this.currentPage = 1;
  }
  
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
      console.log("✅ Save successful, reloading consultations list");
      await this.loadConsultations(this.currentPatientId);
    }
    
    return success;
  }
  
  
  // ============ API: ADD CONSULTATION (API 1) - FIXED ============

private async addConsultationRecord(): Promise<boolean> {
  console.log("=== Starting addConsultation ===");
  
  const isValid = this.validateForm();
  if (!isValid) {
    console.error("Form validation failed, aborting save");
    return false;
  }
  
  if (!this.currentAppointmentId && this.currentPatientId) {
    console.log("Appointment ID not found, fetching...");
    await this.fetchAppointmentIdForPatient(this.currentPatientId);
  }
  
  this.submitState.isLoading = true;
  this.submitState.isError = false;
  
  // Only include prescriptions that have a medicine name (required field)
  const prescriptions: PrescriptionData[] = this.prescriptionsList
    .filter(p => p.medicineName.value.trim() !== "")
    .map(p => ({
      id: p.id || undefined, // 13Dec2025 - Bindu set pres id
      medName: p.medicineName.value.trim(),
      dose: p.dose.value.trim(),
      medIntakeTiming: p.medIntakeTiming.value.trim(),
      frequency: p.frequency.value.trim(),
      duration: p.duration.value.trim(),
      instructions: p.instructions.value.trim()
    }));
  
  // Only include investigations if there's actual content
  const investigations: InvestigationData[] = [];
  const hasLabTests = this.labTests.value.trim() !== "";
  const hasScans = this.scansImaging.value.trim() !== "";
  
  if (hasLabTests || hasScans) {
    investigations.push({
      test: hasLabTests ? this.labTests.value.trim() : "",
      scans: hasScans ? this.scansImaging.value.trim() : "",
      id: this.investigationId || undefined // 13Dec2025 - Bindu Sending id if data exists
    });
  }
  
  const requestBody: CreateConsultationRequest = {
    visitHistoryId: 0,
    visitId: Number(this.visitNumber.value) || 0,
    appointmentId: this.currentAppointmentId || null,
    visitCategory: this.visitType.value || "string",
    patientId: this.currentPatientId || 0,
    doctorId: 0,
    visitDate: new Date().toISOString(),
    symptoms: this.symptoms.value,
    diagnosis: this.diagnosis.value,
    complaints: this.chiefComplaints.value,
    risks: this.risks.value,
    planOfManagement: this.planOfManagement.value,
    doctorPrivateNotes: this.doctorNotes.value,
    followUpDate: this.followUpDate.value 
      ? new Date(this.followUpDate.value).toISOString().split('T')[0] 
      : "",
    prescriptions: prescriptions,
    investigations: investigations
  };
  
  console.log("Creating consultation with data:", requestBody);
  
  const result = await createConsultation(requestBody);
  
  if (result.isError()) {
    this.submitState.isLoading = false;
    this.submitState.isError = true;
    this.submitState.error = new Error(result.error.message);
    console.error("❌ Error adding consultation:", result.error);
    toast.error("Failed to add consultation. Please try again.");
    return false;
  }
  
  if (!result.data) {
    this.submitState.isLoading = false;
    this.submitState.isError = true;
    this.submitState.error = new Error("No data received from server");
    toast.error("Failed to add consultation. Please try again.");
    return false;
  }
  
  const savedConsultation = result.data;
  console.log("✅ Consultation saved successfully:", savedConsultation);
  
  // Add to lists
  this.allConsultations.unshift(savedConsultation);
  this.consultations.unshift(savedConsultation);
  this.totalItems = this.consultations.length;
  
  this.submitState.isLoading = false;
  
  // Exit form mode to return to view
  this.exitFormMode();
  
  toast.success("Consultation added successfully");
  
  return true;
}


  
private async updateConsultationRecord(): Promise<boolean> {
  if (!this.editingConsultationId) {
    console.error("No consultation selected for editing");
    toast.error("No consultation selected for editing");
    return false;
  }
  
  const isValid = this.validateForm();
  if (!isValid) {
    return false;
  }
  
  this.submitState.isLoading = true;
  this.submitState.isError = false;
  
  const originalConsultation = this.allConsultations.find(
    c => c.visitHistoryId === Number(this.editingConsultationId) || c.visitId === Number(this.editingConsultationId)
  );
  
  if (!originalConsultation) {
    this.submitState.isLoading = false;
    toast.error("Original consultation not found");
    return false;
  }
  
  // Only include prescriptions that have a medicine name (required field)
  const prescriptions: PrescriptionData[] = this.prescriptionsList
    .filter(p => p.medicineName.value.trim() !== "")
    .map(p => ({
      id: p.id || undefined, // 13Dec2025 - Bindu set id 
      medName: p.medicineName.value.trim(),
      dose: p.dose.value.trim(),
      medIntakeTiming: p.medIntakeTiming.value.trim(),
      frequency: p.frequency.value.trim(),
      duration: p.duration.value.trim(),
      instructions: p.instructions.value.trim()
    }));
  
  // Only include investigations if there's actual content
  const investigations: InvestigationData[] = [];
  const hasLabTests = this.labTests.value.trim() !== "";
  const hasScans = this.scansImaging.value.trim() !== "";
  
  if (hasLabTests || hasScans) {
    investigations.push({
      test: hasLabTests ? this.labTests.value.trim() : "",
      scans: hasScans ? this.scansImaging.value.trim() : "",
      id: this.investigationId || undefined // 13Dec2025 - Bindu set id
    });
  }
  
  const requestBody: UpdateConsultationRequest = {
    visitHistoryId: originalConsultation.visitHistoryId,
    visitId: originalConsultation.visitId,
    appointmentId: originalConsultation.appointmentId,
    visitCategory: this.visitType.value || "string",
    patientId: this.currentPatientId || 0,
    doctorId: originalConsultation.doctorId,
    visitDate: originalConsultation.visitDate,
    symptoms: this.symptoms.value,
    diagnosis: this.diagnosis.value,
    complaints: this.chiefComplaints.value,
    risks: this.risks.value,
    planOfManagement: this.planOfManagement.value,
    doctorPrivateNotes: this.doctorNotes.value,
    followUpDate: this.followUpDate.value 
      ? new Date(this.followUpDate.value).toISOString().split('T')[0] 
      : "",
    prescriptions: prescriptions,
    investigations: investigations
  };
  
  console.log("Updating consultation with data:", requestBody);
  
  const result = await updateConsultation(
    this.currentPatientId || 0,
    originalConsultation.visitId,
    requestBody
  );
  
  if (result.isError()) {
    this.submitState.isLoading = false;
    this.submitState.isError = true;
    this.submitState.error = new Error(result.error.message);
    console.error("Error updating consultation:", result.error);
    toast.error("Failed to update consultation. Please try again.");
    return false;
  }
  
  if (!result.data) {
    this.submitState.isLoading = false;
    this.submitState.isError = true;
    this.submitState.error = new Error("No data received from server");
    toast.error("Failed to update consultation. Please try again.");
    return false;
  }
  
  this.submitState.isLoading = false;
  
  // Exit form mode to return to view
  this.exitFormMode();
  
  console.log("Consultation updated successfully:", result.data);
  toast.success("Consultation updated successfully");
  
  return true;
}
  // ============ PAGINATION ============
  
  changePage(page: number) {
    this.currentPage = page;
    if (this.currentPatientId) {
      this.loadConsultations(this.currentPatientId);
    }
  }
  
  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
    if (this.currentPatientId) {
      this.loadConsultations(this.currentPatientId);
    }
  }
}