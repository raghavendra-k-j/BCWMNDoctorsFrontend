// // import { FieldsController } from "@/ui/forms/fields-controller";
// // import type { FieldState } from "@/ui/forms/field-state";
// // import { makeAutoObservable, reaction } from "mobx";
// // import type { SessionStore } from "@/features/session/store";
// // import { composeRules } from "@/core/validation/validator";
// // import { toast } from "sonner";
// // import {
// //   buildVisitNumberValidator,
// //   buildVisitTypeValidator,
// //   buildSeenByValidator,
// //   buildRisksconsultValidator,
// //   buildChiefComplaintsValidator,
// //   buildSymptomsValidator,
// //   buildDiagnosisValidator,
// //   buildPlanOfManagementValidator,
// //   buildPrescriptionsValidator,
// //   buildDoctorNotesValidator,
// //   buildLabTestsValidator,
// //   buildScansImagingValidator,
// //   buildFollowUpDateValidator
// // } from "@/domain/validation/consultform-validation";

// // export interface ConsultationRecord {
// //   id: string;
// //   visitNumber: string;
// //   visitType: string;
// //   seenBy: string;
// //   chiefComplaints: string;
// //   symptoms: string;
// //   diagnosis: string;
// //   risks: string;
// //   planOfManagement: string;
// //   prescriptions: string;
// //   doctorNotes: string;
// //   visibleToPatient: boolean;
// //   labTests: string;
// //   scansImaging: string;
// //   followUpDate: Date | null;
// //   createdAt: Date;
// // }

// // export interface PrescriptionRow {
// //   medicineName: FieldState<string>;
// //   dose: FieldState<string>;
// //   frequency: FieldState<string>;
// //   duration: FieldState<string>;
// //   route: FieldState<string>;
// //   instructions: FieldState<string>;
// // }

// // type FormMode = "view" | "add" | "edit";

// // export class ConsultationFormStore {
// //   form = new FieldsController();
// //   sessionStore: SessionStore;
  
// //   // Form Fields
// //   visitNumber!: FieldState<string>;
// //   visitType!: FieldState<string>;
// //   seenBy!: FieldState<string>;
// //   chiefComplaints!: FieldState<string>;
// //   symptoms!: FieldState<string>;
// //   diagnosis!: FieldState<string>;
// //   risks!: FieldState<string>;
// //   planOfManagement!: FieldState<string>;
// //   prescriptions!: FieldState<string>;
// //   doctorNotes!: FieldState<string>;
// //   visibleToPatient!: FieldState<boolean>;
// //   labTests!: FieldState<string>;
// //   scansImaging!: FieldState<string>;
// //   followUpDate!: FieldState<Date | null>;
  
// //   // Prescription Management
// //   prescriptionsList: PrescriptionRow[] = [];
// //   prescriptionForm = new FieldsController();
// //   prescriptionModalFields: Partial<PrescriptionRow> = {};
// //   prescriptionModalSaveState = {
// //     isLoading: false,
// //     isError: false,
// //     error: null as Error | null
// //   };
  
// //   // Data
// //   consultations: ConsultationRecord[] = [];
// //   allConsultations: ConsultationRecord[] = [];
// //   currentPatientId: number | null = null;
// //   searchQuery: string = "";
  
// //   // Pagination
// //   currentPage = 1;
// //   pageSize = 10;
// //   totalItems = 0;
  
// //   // UI State
// //   mode: FormMode = "view";
// //   editingConsultationId: string | null = null;
  
// //   // Load States
// //   loadState = {
// //     isInit: true,
// //     isLoading: false,
// //     isError: false,
// //     isLoaded: false,
// //     error: new Error("No error")
// //   };
  
// //   // Submit State
// //   submitState = {
// //     isLoading: false,
// //     isError: false,
// //     error: null as Error | null
// //   };
  
// //   // Filters
// //   statusFilters: string[] = [];
// //   fromDate: string = "";
// //   toDate: string = "";
  
// //   constructor(sessionStore: SessionStore) {
// //     this.sessionStore = sessionStore;
// //     makeAutoObservable(this);
// //     this.initFields();
// //     this.initializePrescriptionModalFields();
// //     this.setupReactions();
// //   }
  
// //   private setupReactions() {
// //     // Auto-uncheck "Visible to Patient" when Doctor Notes is cleared
// //     reaction(
// //       () => this.doctorNotes.value,
// //       (newValue: string) => {
// //         if (!newValue.trim() && this.visibleToPatient.value) {
// //           this.visibleToPatient.set(false);
// //         }
// //       }
// //     );
// //   }
  
// //   private initFields() {
// //     // Visit Number - optional field with validation
// //     this.visitNumber = this.form.field<string>("visitNumber", "", {
// //       validator: buildVisitNumberValidator({ label: "Visit Number" })
// //     });
    
// //     // Visit Type - optional field, no validation
// //     this.visitType = this.form.field<string>("visitType", "", {
// //       validator: buildVisitTypeValidator({ label: "Visit Type" })
// //     });
    
// //     // Seen By (Doctor Name) - optional field with validation
// //     this.seenBy = this.form.field<string>("seenBy", "", {
// //       validator: buildSeenByValidator({ label: "Seen By (Doctor)" })
// //     });
    
// //     // Chief Complaints - optional field with validation
// //     this.chiefComplaints = this.form.field<string>("chiefComplaints", "", {
// //       validator: buildChiefComplaintsValidator({ label: "Chief Complaints" })
// //     });
    
// //     // Symptoms - optional field with validation
// //     this.symptoms = this.form.field<string>("symptoms", "", {
// //       validator: buildSymptomsValidator({ label: "Symptoms" })
// //     });
    
// //     // Diagnosis - optional field with validation
// //     this.diagnosis = this.form.field<string>("diagnosis", "", {
// //       validator: buildDiagnosisValidator({ label: "Diagnosis" })
// //     });
    
// //     // Risks - optional field with validation
// //     this.risks = this.form.field<string>("risks", "", {
// //       validator: buildRisksconsultValidator({ label: "Risks" })
// //     });
    
// //     // Plan of Management - optional field with validation
// //     this.planOfManagement = this.form.field<string>("planOfManagement", "", {
// //       validator: buildPlanOfManagementValidator({ label: "Plan of Management" })
// //     });
    
// //     // Prescriptions - optional field with validation
// //     this.prescriptions = this.form.field<string>("prescriptions", "", {
// //       validator: buildPrescriptionsValidator({ label: "Prescriptions" })
// //     });
    
// //     // Doctor Notes - optional field with validation
// //     this.doctorNotes = this.form.field<string>("doctorNotes", "", {
// //       validator: buildDoctorNotesValidator({ label: "Doctor Notes" })
// //     });
    
// //     // Visible to Patient - boolean field with custom validation
// //     this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false, {
// //       validator: composeRules<boolean>([
// //         (value: boolean | null | undefined) => {
// //           // If checkbox is checked but doctor notes is empty, show error
// //           if (value && !this.doctorNotes.value.trim()) {
// //             return "Doctor Notes must be filled before making it visible to patient";
// //           }
// //           return null;
// //         }
// //       ])
// //     });
    
// //     // Lab Tests - optional field with validation
// //     this.labTests = this.form.field<string>("labTests", "", {
// //       validator: buildLabTestsValidator({ label: "Lab Tests" })
// //     });
    
// //     // Scans/Imaging - optional field with validation
// //     this.scansImaging = this.form.field<string>("scansImaging", "", {
// //       validator: buildScansImagingValidator({ label: "Scans/Imaging" })
// //     });
    
// //     // Follow-up Date - optional date field
// //     this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
// //       validator: buildFollowUpDateValidator({ label: "Follow-up Date" })
// //     });
// //   }
  
// //   // ============ PRESCRIPTION MANAGEMENT ============
  
// //   // Initialize prescription modal fields
// //   initializePrescriptionModalFields() {
// //     this.prescriptionModalFields = {
// //       medicineName: this.prescriptionForm.field<string>("medicineName", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (!value || !value.trim()) {
// //               return "Medicine name is required";
// //             }
// //             if (value.trim().length < 2) {
// //               return "Medicine name must be at least 2 characters";
// //             }
// //             if (value.trim().length > 200) {
// //               return "Medicine name must not exceed 200 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       }),
// //       dose: this.prescriptionForm.field<string>("dose", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (value && value.trim().length > 100) {
// //               return "Dose must not exceed 100 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       }),
// //       frequency: this.prescriptionForm.field<string>("frequency", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (value && value.trim().length > 100) {
// //               return "Frequency must not exceed 100 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       }),
// //       duration: this.prescriptionForm.field<string>("duration", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (value && value.trim().length > 100) {
// //               return "Duration must not exceed 100 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       }),
// //       route: this.prescriptionForm.field<string>("route", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (value && value.trim().length > 100) {
// //               return "Route must not exceed 100 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       }),
// //       instructions: this.prescriptionForm.field<string>("instructions", "", {
// //         validator: composeRules<string>([
// //           (value) => {
// //             if (value && value.trim().length > 500) {
// //               return "Instructions must not exceed 500 characters";
// //             }
// //             return null;
// //           }
// //         ])
// //       })
// //     };
    
// //     this.prescriptionForm.captureInitialState();
// //   }
  
// //   // Populate prescription modal fields for editing
// //   populatePrescriptionModalFields(row: PrescriptionRow) {
// //     if (this.prescriptionModalFields.medicineName) {
// //       this.prescriptionModalFields.medicineName.set(row.medicineName.value);
// //     }
// //     if (this.prescriptionModalFields.dose) {
// //       this.prescriptionModalFields.dose.set(row.dose.value);
// //     }
// //     if (this.prescriptionModalFields.frequency) {
// //       this.prescriptionModalFields.frequency.set(row.frequency.value);
// //     }
// //     if (this.prescriptionModalFields.duration) {
// //       this.prescriptionModalFields.duration.set(row.duration.value);
// //     }
// //     if (this.prescriptionModalFields.route) {
// //       this.prescriptionModalFields.route.set(row.route.value);
// //     }
// //     if (this.prescriptionModalFields.instructions) {
// //       this.prescriptionModalFields.instructions.set(row.instructions.value);
// //     }
    
// //     this.prescriptionForm.captureInitialState();
// //   }
  
// //   // Reset prescription modal fields
// //   resetPrescriptionModalFields() {
// //     if (this.prescriptionModalFields.medicineName) {
// //       this.prescriptionModalFields.medicineName.set("");
// //     }
// //     if (this.prescriptionModalFields.dose) {
// //       this.prescriptionModalFields.dose.set("");
// //     }
// //     if (this.prescriptionModalFields.frequency) {
// //       this.prescriptionModalFields.frequency.set("");
// //     }
// //     if (this.prescriptionModalFields.duration) {
// //       this.prescriptionModalFields.duration.set("");
// //     }
// //     if (this.prescriptionModalFields.route) {
// //       this.prescriptionModalFields.route.set("");
// //     }
// //     if (this.prescriptionModalFields.instructions) {
// //       this.prescriptionModalFields.instructions.set("");
// //     }
    
// //     this.prescriptionForm.captureInitialState();
// //   }
  
// //   // Check if prescription modal has unsaved changes
// //   get hasUnsavedPrescriptionModalChanges(): boolean {
// //     return this.prescriptionForm.hasChanges;
// //   }
  
// //   // Validate prescription modal form
// //   validatePrescriptionModalForm(): boolean {
// //     const isFormValid = this.prescriptionForm.validateForm();
// //     if (!isFormValid) {
// //       console.error("Prescription form validation failed");
// //       toast.error("Please fix validation errors before saving");
// //       return false;
// //     }
// //     return true;
// //   }
  
// //   // Save prescription modal data (add or update)
// //   async savePrescriptionModalData(editingIndex: number | null = null): Promise<boolean> {
// //     if (!this.validatePrescriptionModalForm()) {
// //       return false;
// //     }
    
// //     this.prescriptionModalSaveState.isLoading = true;
// //     this.prescriptionModalSaveState.isError = false;
    
// //     try {
// //       const prescriptionRow: PrescriptionRow = {
// //         medicineName: this.prescriptionForm.field<string>("medicineName_saved_" + Date.now(), this.prescriptionModalFields.medicineName?.value || ""),
// //         dose: this.prescriptionForm.field<string>("dose_saved_" + Date.now(), this.prescriptionModalFields.dose?.value || ""),
// //         frequency: this.prescriptionForm.field<string>("frequency_saved_" + Date.now(), this.prescriptionModalFields.frequency?.value || ""),
// //         duration: this.prescriptionForm.field<string>("duration_saved_" + Date.now(), this.prescriptionModalFields.duration?.value || ""),
// //         route: this.prescriptionForm.field<string>("route_saved_" + Date.now(), this.prescriptionModalFields.route?.value || ""),
// //         instructions: this.prescriptionForm.field<string>("instructions_saved_" + Date.now(), this.prescriptionModalFields.instructions?.value || "")
// //       };
      
// //       if (editingIndex !== null && editingIndex >= 0) {
// //         // Update existing prescription
// //         this.prescriptionsList[editingIndex] = prescriptionRow;
// //         toast.success("Prescription updated successfully");
// //       } else {
// //         // Add new prescription
// //         this.prescriptionsList.push(prescriptionRow);
// //         toast.success("Prescription added successfully");
// //       }
      
// //       this.prescriptionModalSaveState.isLoading = false;
// //       this.resetPrescriptionModalFields();
      
// //       return true;
// //     } catch (error) {
// //       this.prescriptionModalSaveState.isLoading = false;
// //       this.prescriptionModalSaveState.isError = true;
// //       this.prescriptionModalSaveState.error = error as Error;
// //       console.error("Error saving prescription:", error);
// //       toast.error("Failed to save prescription. Please try again.");
// //       return false;
// //     }
// //   }
  
// //   // Remove prescription from list
// //   removePrescription(index: number) {
// //     if (index >= 0 && index < this.prescriptionsList.length) {
// //       this.prescriptionsList.splice(index, 1);
// //       toast.success("Prescription removed successfully");
// //     }
// //   }
  
// //   // ============ MODE MANAGEMENT ============
  
// //   get isViewMode() {
// //     return this.mode === "view";
// //   }
  
// //   get isAddMode() {
// //     return this.mode === "add";
// //   }
  
// //   get isEditMode() {
// //     return this.mode === "edit";
// //   }
  
// //   get isFormOpen() {
// //     return this.mode === "add" || this.mode === "edit";
// //   }
  
// //   enterAddMode() {
// //     this.mode = "add";
// //     this.editingConsultationId = null;
// //     this.resetForm();
// //     // Prefill seenBy with logged-in user's name
// //     this.seenBy.set(this.sessionStore.adminUser.fullName);
// //   }
  
// //   enterEditMode(consultationId: string) {
// //     const consultation = this.consultations.find(c => c.id === consultationId);
// //     if (!consultation) {
// //       console.error("Consultation not found:", consultationId);
// //       toast.error("Consultation not found");
// //       return;
// //     }
    
// //     this.mode = "edit";
// //     this.editingConsultationId = consultationId;
// //     this.populateForm(consultation);
// //   }
  
// //   exitFormMode() {
// //     this.mode = "view";
// //     this.editingConsultationId = null;
// //     this.resetForm();
// //   }
  
// //   // ============ FORM OPERATIONS ============
  
// //   private populateForm(consultation: ConsultationRecord) {
// //     this.visitNumber.set(consultation.visitNumber);
// //     this.visitType.set(consultation.visitType);
// //     this.seenBy.set(consultation.seenBy);
// //     this.chiefComplaints.set(consultation.chiefComplaints);
// //     this.symptoms.set(consultation.symptoms);
// //     this.diagnosis.set(consultation.diagnosis);
// //     this.risks.set(consultation.risks);
// //     this.planOfManagement.set(consultation.planOfManagement);
// //     this.prescriptions.set(consultation.prescriptions);
// //     this.doctorNotes.set(consultation.doctorNotes);
// //     this.visibleToPatient.set(consultation.visibleToPatient);
// //     this.labTests.set(consultation.labTests);
// //     this.scansImaging.set(consultation.scansImaging);
// //     this.followUpDate.set(consultation.followUpDate);
// //     this.form.captureInitialState();
// //   }
  
// //   resetForm() {
// //     this.visitNumber.set("");
// //     this.visitType.set("");
// //     this.seenBy.set(this.sessionStore.adminUser.fullName);
// //     this.chiefComplaints.set("");
// //     this.symptoms.set("");
// //     this.diagnosis.set("");
// //     this.risks.set("");
// //     this.planOfManagement.set("");
// //     this.prescriptions.set("");
// //     this.doctorNotes.set("");
// //     this.visibleToPatient.set(false);
// //     this.labTests.set("");
// //     this.scansImaging.set("");
// //     this.followUpDate.set(null);
    
// //     // Reset prescriptions list
// //     this.prescriptionsList = [];
// //     this.resetPrescriptionModalFields();
    
// //     // Capture the current state as the initial state to reset change tracking
// //     this.form.captureInitialState();
// //   }
  
// //   get hasUnsavedChanges(): boolean {
// //     return this.form.hasChanges;
// //   }
  
// //   // ============ CHECKBOX HELPER ============
  
// //   get isVisibleToPatientDisabled(): boolean {
// //     return !this.doctorNotes.value.trim();
// //   }
  
// //   // ============ FORM VALIDATION ============
  
// //   validateForm(): boolean {
// //     const isFormValid = this.form.validateForm();
// //     if (!isFormValid) {
// //       console.error("Form validation failed");
// //       toast.error("Please fix validation errors before saving");
// //       return false;
// //     }
// //     return true;
// //   }
  
// //   // ============ SEARCH & FILTER ============
  
// //   changeSearchQuery(query: string) {
// //     this.searchQuery = query;
// //     this.filterConsultations();
// //   }
  
// //   setStatusFilters(values: string[]) {
// //     this.statusFilters = values;
// //   }
  
// //   setDateFilters(from: string, to: string) {
// //     this.fromDate = from;
// //     this.toDate = to;
// //   }
  
// //   private filterConsultations() {
// //     if (!this.searchQuery.trim()) {
// //       this.consultations = [...this.allConsultations];
// //     } else {
// //       const lowerQuery = this.searchQuery.toLowerCase();
// //       this.consultations = this.allConsultations.filter(consultation =>
// //         consultation.seenBy.toLowerCase().includes(lowerQuery)
// //       );
// //     }
// //     this.totalItems = this.consultations.length;
// //     this.currentPage = 1;
// //   }
  
// //   // ============ DATA OPERATIONS ============
  
// //   async loadConsultations(patientId: number) {
// //     this.currentPatientId = patientId;
// //     this.loadState.isLoading = true;
// //     this.loadState.isError = false;
// //     this.loadState.isInit = false;
    
// //     try {
// //       // TODO: Replace with actual API call
// //       // Mock data for development
// //       this.allConsultations = [
// //         {
// //           id: "1",
// //           visitNumber: "V-2024-001",
// //           visitType: "Online",
// //           seenBy: "Dr. Sarah Johnson",
// //           chiefComplaints: "Persistent headache and dizziness for 3 days",
// //           symptoms: "Severe headache, dizziness, nausea, sensitivity to light",
// //           diagnosis: "Migraine with aura, likely stress-induced",
// //           risks: "Potential for chronic migraine if not managed properly",
// //           planOfManagement: "Pain management, stress reduction techniques, lifestyle modifications",
// //           prescriptions: "Sumatriptan 50mg as needed, Paracetamol 500mg for mild pain",
// //           doctorNotes: "Patient reports increased work stress. Advised to maintain sleep schedule and hydration.",
// //           visibleToPatient: true,
// //           labTests: "Complete Blood Count (CBC), Blood pressure monitoring",
// //           scansImaging: "CT scan if symptoms persist beyond 2 weeks",
// //           followUpDate: new Date(2024, 11, 15),
// //           createdAt: new Date(2024, 10, 20)
// //         },
// //         {
// //           id: "2",
// //           visitNumber: "V-2024-002",
// //           visitType: "Online",
// //           seenBy: "Dr. Michael Chen",
// //           chiefComplaints: "Chest pain and shortness of breath",
// //           symptoms: "Intermittent chest pain, difficulty breathing during exertion",
// //           diagnosis: "Suspected angina, requires further cardiac evaluation",
// //           risks: "Risk of myocardial infarction if left untreated",
// //           planOfManagement: "Immediate ECG, stress test, lifestyle modifications, medication",
// //           prescriptions: "Aspirin 81mg daily, Nitroglycerin as needed",
// //           doctorNotes: "Patient has family history of heart disease. Urgent follow-up required.",
// //           visibleToPatient: true,
// //           labTests: "Cardiac enzymes, Lipid panel, ECG",
// //           scansImaging: "Echocardiogram, Stress test",
// //           followUpDate: new Date(2024, 11, 5),
// //           createdAt: new Date(2024, 10, 15)
// //         },
// //       ];
// //       this.consultations = [...this.allConsultations];
// //       this.totalItems = this.consultations.length;
      
// //       this.loadState.isLoaded = true;
// //       this.loadState.isLoading = false;
// //       toast.success("Consultations loaded successfully");
// //     } catch (error) {
// //       this.loadState.isError = true;
// //       this.loadState.isLoading = false;
// //       this.loadState.error = error as Error;
// //       console.error("Error loading consultations:", error);
// //       toast.error("Failed to load consultations");
// //     }
// //   }
  
// //   async saveConsultation(): Promise<boolean> {
// //     if (this.isAddMode) {
// //       return this.addConsultation();
// //     } else if (this.isEditMode) {
// //       return this.updateConsultation();
// //     }
// //     return false;
// //   }
  
// //   private async addConsultation(): Promise<boolean> {
// //     // Validate form before submitting
// //     const isValid = this.validateForm();
// //     if (!isValid) {
// //       return false;
// //     }
    
// //     this.submitState.isLoading = true;
// //     this.submitState.isError = false;
    
// //     try {
// //       const newConsultation: ConsultationRecord = {
// //         id: Date.now().toString(),
// //         visitNumber: this.visitNumber.value,
// //         visitType: this.visitType.value,
// //         seenBy: this.seenBy.value,
// //         chiefComplaints: this.chiefComplaints.value,
// //         symptoms: this.symptoms.value,
// //         diagnosis: this.diagnosis.value,
// //         risks: this.risks.value,
// //         planOfManagement: this.planOfManagement.value,
// //         prescriptions: this.prescriptions.value,
// //         doctorNotes: this.doctorNotes.value,
// //         visibleToPatient: this.visibleToPatient.value,
// //         labTests: this.labTests.value,
// //         scansImaging: this.scansImaging.value,
// //         followUpDate: this.followUpDate.value,
// //         createdAt: new Date()
// //       };
      
// //       // TODO: Replace with actual API call
// //       // const response = await consultationApi.createConsultation(this.currentPatientId, newConsultation);
      
// //       // Add to top of both lists
// //       this.allConsultations.unshift(newConsultation);
// //       this.consultations.unshift(newConsultation);
// //       this.totalItems = this.consultations.length;
      
// //       this.submitState.isLoading = false;
      
// //       console.log("Consultation added successfully");
// //       toast.success("Consultation added successfully");
      
// //       return true;
// //     } catch (error) {
// //       this.submitState.isLoading = false;
// //       this.submitState.isError = true;
// //       this.submitState.error = error as Error;
// //       console.error("Error adding consultation:", error);
// //       toast.error("Failed to add consultation. Please try again.");
// //       return false;
// //     }
// //   }
  
// //   private async updateConsultation(): Promise<boolean> {
// //     if (!this.editingConsultationId) {
// //       console.error("No consultation selected for editing");
// //       toast.error("No consultation selected for editing");
// //       return false;
// //     }
    
// //     // Validate form before submitting
// //     const isValid = this.validateForm();
// //     if (!isValid) {
// //       return false;
// //     }
    
// //     this.submitState.isLoading = true;
// //     this.submitState.isError = false;
    
// //     try {
// //       const updatedConsultation: ConsultationRecord = {
// //         id: this.editingConsultationId,
// //         visitNumber: this.visitNumber.value,
// //         visitType: this.visitType.value,
// //         seenBy: this.seenBy.value,
// //         chiefComplaints: this.chiefComplaints.value,
// //         symptoms: this.symptoms.value,
// //         diagnosis: this.diagnosis.value,
// //         risks: this.risks.value,
// //         planOfManagement: this.planOfManagement.value,
// //         prescriptions: this.prescriptions.value,
// //         doctorNotes: this.doctorNotes.value,
// //         visibleToPatient: this.visibleToPatient.value,
// //         labTests: this.labTests.value,
// //         scansImaging: this.scansImaging.value,
// //         followUpDate: this.followUpDate.value,
// //         createdAt: new Date() // This should come from the original record in real scenario
// //       };
      
// //       // TODO: Replace with actual API call
// //       // await consultationApi.updateConsultation(this.editingConsultationId, updatedConsultation);
      
// //       // Update in both lists
// //       const index = this.consultations.findIndex(c => c.id === this.editingConsultationId);
// //       if (index !== -1) {
// //         this.consultations[index] = updatedConsultation;
// //       }
      
// //       const allIndex = this.allConsultations.findIndex(c => c.id === this.editingConsultationId);
// //       if (allIndex !== -1) {
// //         this.allConsultations[allIndex] = updatedConsultation;
// //       }
      
// //       this.submitState.isLoading = false;
      
// //       console.log("Consultation updated successfully");
// //       toast.success("Consultation updated successfully");
      
// //       return true;
// //     } catch (error) {
// //       this.submitState.isLoading = false;
// //       this.submitState.isError = true;
// //       this.submitState.error = error as Error;
// //       console.error("Error updating consultation:", error);
// //       toast.error("Failed to update consultation. Please try again.");
// //       return false;
// //     }
// //   }
  
// //   // ============ PAGINATION ============
  
// //   changePage(page: number) {
// //     this.currentPage = page;
// //     if (this.currentPatientId) {
// //       this.loadConsultations(this.currentPatientId);
// //     }
// //   }
  
// //   changePageSize(size: number) {
// //     this.pageSize = size;
// //     this.currentPage = 1;
// //     if (this.currentPatientId) {
// //       this.loadConsultations(this.currentPatientId);
// //     }
// //   }
// // }
// import { FieldsController } from "@/ui/forms/fields-controller";
// import type { FieldState } from "@/ui/forms/field-state";
// import { makeAutoObservable, reaction } from "mobx";
// import type { SessionStore } from "@/features/session/store";
// import { composeRules } from "@/core/validation/validator";
// import { toast } from "sonner";
// import {
//   buildVisitNumberValidator,
//   buildVisitTypeValidator,
//   buildSeenByValidator,
//   buildRisksconsultValidator,
//   buildChiefComplaintsValidator,
//   buildSymptomsValidator,
//   buildDiagnosisValidator,
//   buildPlanOfManagementValidator,
//   buildPrescriptionsValidator,
//   buildDoctorNotesValidator,
//   buildLabTestsValidator,
//   buildScansImagingValidator,
//   buildFollowUpDateValidator
// } from "@/domain/validation/consultform-validation";

// export interface ConsultationRecord {
//   visitHistoryId: number;
//   visitId: number;
//   appointmentId: number;
//   consultationMode: string;
//   patientId: number;
//   doctorId: number;
//   visitDate: string;
//   symptoms: string;
//   diagnosis: string;
//   complaints: string;
//   risks: string;
//   planOfManagement: string;
//   doctorPrivateNotes: string;
//   followUpDate: string;
//   prescriptions: PrescriptionData[];
//   investigations: InvestigationData[];
// }

// export interface PrescriptionData {
//   id?: number;
//   patientId?: number;
//   doctorId?: number;
//   noteId?: number;
//   visitDate?: string;
//   medName: string;
//   dose: string;
//   frequency: string;
//   duration: string;
//   instructions: string;
//   url?: string;
// }

// export interface InvestigationData {
//   id?: number;
//   patientId?: number;
//   doctorId?: number;
//   noteId?: number;
//   prescribedAt?: string;
//   test: string;
//   scans: string;
//   doctorPresUrl?: string;
//   testUpdatedStatus?: string;
//   scanUpdatedStatus?: string;
// }

// export interface PrescriptionRow {
//   medicineName: FieldState<string>;
//   dose: FieldState<string>;
//   frequency: FieldState<string>;
//   duration: FieldState<string>;
//   route: FieldState<string>;
//   instructions: FieldState<string>;
// }

// type FormMode = "view" | "add" | "edit";

// // API Configuration
// const API_BASE_URL = "http://45.194.46.34:20040/dev/api/api";

// export class ConsultationFormStore {
//   form = new FieldsController();
//   sessionStore: SessionStore;
  
//   // Form Fields
//   visitNumber!: FieldState<string>;
//   visitType!: FieldState<string>;
//   seenBy!: FieldState<string>;
//   chiefComplaints!: FieldState<string>;
//   symptoms!: FieldState<string>;
//   diagnosis!: FieldState<string>;
//   risks!: FieldState<string>;
//   planOfManagement!: FieldState<string>;
//   prescriptions!: FieldState<string>;
//   doctorNotes!: FieldState<string>;
//   visibleToPatient!: FieldState<boolean>;
//   labTests!: FieldState<string>;
//   scansImaging!: FieldState<string>;
//   followUpDate!: FieldState<Date | null>;
  
//   // Prescription Management
//   prescriptionsList: PrescriptionRow[] = [];
//   prescriptionForm = new FieldsController();
//   prescriptionModalFields: Partial<PrescriptionRow> = {};
//   prescriptionModalSaveState = {
//     isLoading: false,
//     isError: false,
//     error: null as Error | null
//   };
  
//   // Data
//   consultations: ConsultationRecord[] = [];
//   allConsultations: ConsultationRecord[] = [];
//   currentPatientId: number | null = null;
//   searchQuery: string = "";
  
//   // Pagination
//   currentPage = 1;
//   pageSize = 10;
//   totalItems = 0;
  
//   // UI State
//   mode: FormMode = "view";
//   editingConsultationId: string | null = null;
  
//   // Load States
//   loadState = {
//     isInit: true,
//     isLoading: false,
//     isError: false,
//     isLoaded: false,
//     error: new Error("No error")
//   };
  
//   // Visit Number Load State
//   visitNumberLoadState = {
//     isLoading: false,
//     isError: false,
//     error: null as Error | null
//   };
  
//   // Submit State
//   submitState = {
//     isLoading: false,
//     isError: false,
//     error: null as Error | null
//   };
  
//   // Filters
//   statusFilters: string[] = [];
//   fromDate: string = "";
//   toDate: string = "";
  
//   constructor(sessionStore: SessionStore) {
//     this.sessionStore = sessionStore;
//     makeAutoObservable(this);
//     this.initFields();
//     this.initializePrescriptionModalFields();
//     this.setupReactions();
//   }
  
//   private setupReactions() {
//     // Auto-uncheck "Visible to Patient" when Doctor Notes is cleared
//     reaction(
//       () => this.doctorNotes.value,
//       (newValue: string) => {
//         if (!newValue.trim() && this.visibleToPatient.value) {
//           this.visibleToPatient.set(false);
//         }
//       }
//     );
//   }
  
//   private initFields() {
//     // Visit Number - optional field with validation
//     this.visitNumber = this.form.field<string>("visitNumber", "", {
//       validator: buildVisitNumberValidator({ label: "Visit Number" })
//     });
    
//     // Visit Type - optional field, no validation
//     this.visitType = this.form.field<string>("visitType", "", {
//       validator: buildVisitTypeValidator({ label: "Visit Type" })
//     });
    
//     // Seen By (Doctor Name) - optional field with validation
//     this.seenBy = this.form.field<string>("seenBy", "", {
//       validator: buildSeenByValidator({ label: "Seen By (Doctor)" })
//     });
    
//     // Chief Complaints - optional field with validation
//     this.chiefComplaints = this.form.field<string>("chiefComplaints", "", {
//       validator: buildChiefComplaintsValidator({ label: "Chief Complaints" })
//     });
    
//     // Symptoms - optional field with validation
//     this.symptoms = this.form.field<string>("symptoms", "", {
//       validator: buildSymptomsValidator({ label: "Symptoms" })
//     });
    
//     // Diagnosis - optional field with validation
//     this.diagnosis = this.form.field<string>("diagnosis", "", {
//       validator: buildDiagnosisValidator({ label: "Diagnosis" })
//     });
    
//     // Risks - optional field with validation
//     this.risks = this.form.field<string>("risks", "", {
//       validator: buildRisksconsultValidator({ label: "Risks" })
//     });
    
//     // Plan of Management - optional field with validation
//     this.planOfManagement = this.form.field<string>("planOfManagement", "", {
//       validator: buildPlanOfManagementValidator({ label: "Plan of Management" })
//     });
    
//     // Prescriptions - optional field with validation
//     this.prescriptions = this.form.field<string>("prescriptions", "", {
//       validator: buildPrescriptionsValidator({ label: "Prescriptions" })
//     });
    
//     // Doctor Notes - optional field with validation
//     this.doctorNotes = this.form.field<string>("doctorNotes", "", {
//       validator: buildDoctorNotesValidator({ label: "Doctor Notes" })
//     });
    
//     // Visible to Patient - boolean field with custom validation
//     this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false, {
//       validator: composeRules<boolean>([
//         (value: boolean | null | undefined) => {
//           // If checkbox is checked but doctor notes is empty, show error
//           if (value && !this.doctorNotes.value.trim()) {
//             return "Doctor Notes must be filled before making it visible to patient";
//           }
//           return null;
//         }
//       ])
//     });
    
//     // Lab Tests - optional field with validation
//     this.labTests = this.form.field<string>("labTests", "", {
//       validator: buildLabTestsValidator({ label: "Lab Tests" })
//     });
    
//     // Scans/Imaging - optional field with validation
//     this.scansImaging = this.form.field<string>("scansImaging", "", {
//       validator: buildScansImagingValidator({ label: "Scans/Imaging" })
//     });
    
//     // Follow-up Date - optional date field
//     this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
//       validator: buildFollowUpDateValidator({ label: "Follow-up Date" })
//     });
//   }
  
//   // ============ API: FETCH VISIT NUMBER ============
  
//   async fetchVisitNumber(patientId: number): Promise<void> {
//     this.visitNumberLoadState.isLoading = true;
//     this.visitNumberLoadState.isError = false;
//     this.visitNumberLoadState.error = null;
    
//     try {
//       const response = await fetch(`${API_BASE_URL}/visit-history/${patientId}`, {
//         method: 'GET',
//         headers: {
//           'accept': '*/*'
//         }
//       });
      
//       if (!response.ok) {
//         throw new Error(`Failed to fetch visit number: ${response.status} ${response.statusText}`);
//       }
      
//       const visitNumber = await response.text(); // API returns plain text (number)
      
//       // Set the visit number in the form field
//       this.visitNumber.set(visitNumber);
//       this.visitNumber.validate();
      
//       this.visitNumberLoadState.isLoading = false;
//       console.log("Visit number loaded:", visitNumber);
//     } catch (error) {
//       this.visitNumberLoadState.isLoading = false;
//       this.visitNumberLoadState.isError = true;
//       this.visitNumberLoadState.error = error as Error;
//       console.error("Error fetching visit number:", error);
//       toast.error("Failed to load visit number");
//     }
//   }
  
//   // ============ API: LOAD CONSULTATION BY VISIT ID ============
  
//   async loadConsultationByVisitId(patientId: number, visitId: number): Promise<void> {
//     this.loadState.isLoading = true;
//     this.loadState.isError = false;
    
//     try {
//       const response = await fetch(`${API_BASE_URL}/visit-history/${patientId}/${visitId}`, {
//         method: 'GET',
//         headers: {
//           'accept': '*/*'
//         }
//       });
      
//       if (!response.ok) {
//         throw new Error(`Failed to fetch consultation: ${response.status} ${response.statusText}`);
//       }
      
//       const data: ConsultationRecord = await response.json();
      
//       // Populate form with the fetched data
//       this.populateFormFromAPI(data);
      
//       this.loadState.isLoading = false;
//       console.log("Consultation loaded for edit:", data);
//     } catch (error) {
//       this.loadState.isLoading = false;
//       this.loadState.isError = true;
//       this.loadState.error = error as Error;
//       console.error("Error loading consultation:", error);
//       toast.error("Failed to load consultation details");
//     }
//   }
  
//   // ============ PRESCRIPTION MANAGEMENT ============
  
//   // Initialize prescription modal fields
//   initializePrescriptionModalFields() {
//     this.prescriptionModalFields = {
//       medicineName: this.prescriptionForm.field<string>("medicineName", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (!value || !value.trim()) {
//               return "Medicine name is required";
//             }
//             if (value.trim().length < 2) {
//               return "Medicine name must be at least 2 characters";
//             }
//             if (value.trim().length > 200) {
//               return "Medicine name must not exceed 200 characters";
//             }
//             return null;
//           }
//         ])
//       }),
//       dose: this.prescriptionForm.field<string>("dose", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (value && value.trim().length > 100) {
//               return "Dose must not exceed 100 characters";
//             }
//             return null;
//           }
//         ])
//       }),
//       frequency: this.prescriptionForm.field<string>("frequency", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (value && value.trim().length > 100) {
//               return "Frequency must not exceed 100 characters";
//             }
//             return null;
//           }
//         ])
//       }),
//       duration: this.prescriptionForm.field<string>("duration", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (value && value.trim().length > 100) {
//               return "Duration must not exceed 100 characters";
//             }
//             return null;
//           }
//         ])
//       }),
//       route: this.prescriptionForm.field<string>("route", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (value && value.trim().length > 100) {
//               return "Route must not exceed 100 characters";
//             }
//             return null;
//           }
//         ])
//       }),
//       instructions: this.prescriptionForm.field<string>("instructions", "", {
//         validator: composeRules<string>([
//           (value) => {
//             if (value && value.trim().length > 500) {
//               return "Instructions must not exceed 500 characters";
//             }
//             return null;
//           }
//         ])
//       })
//     };
    
//     this.prescriptionForm.captureInitialState();
//   }
  
//   // Populate prescription modal fields for editing
//   populatePrescriptionModalFields(row: PrescriptionRow) {
//     if (this.prescriptionModalFields.medicineName) {
//       this.prescriptionModalFields.medicineName.set(row.medicineName.value);
//     }
//     if (this.prescriptionModalFields.dose) {
//       this.prescriptionModalFields.dose.set(row.dose.value);
//     }
//     if (this.prescriptionModalFields.frequency) {
//       this.prescriptionModalFields.frequency.set(row.frequency.value);
//     }
//     if (this.prescriptionModalFields.duration) {
//       this.prescriptionModalFields.duration.set(row.duration.value);
//     }
//     if (this.prescriptionModalFields.route) {
//       this.prescriptionModalFields.route.set(row.route.value);
//     }
//     if (this.prescriptionModalFields.instructions) {
//       this.prescriptionModalFields.instructions.set(row.instructions.value);
//     }
    
//     this.prescriptionForm.captureInitialState();
//   }
  
//   // Reset prescription modal fields
//   resetPrescriptionModalFields() {
//     if (this.prescriptionModalFields.medicineName) {
//       this.prescriptionModalFields.medicineName.set("");
//     }
//     if (this.prescriptionModalFields.dose) {
//       this.prescriptionModalFields.dose.set("");
//     }
//     if (this.prescriptionModalFields.frequency) {
//       this.prescriptionModalFields.frequency.set("");
//     }
//     if (this.prescriptionModalFields.duration) {
//       this.prescriptionModalFields.duration.set("");
//     }
//     if (this.prescriptionModalFields.route) {
//       this.prescriptionModalFields.route.set("");
//     }
//     if (this.prescriptionModalFields.instructions) {
//       this.prescriptionModalFields.instructions.set("");
//     }
    
//     this.prescriptionForm.captureInitialState();
//   }
  
//   // Check if prescription modal has unsaved changes
//   get hasUnsavedPrescriptionModalChanges(): boolean {
//     return this.prescriptionForm.hasChanges;
//   }
  
//   // Validate prescription modal form
//   validatePrescriptionModalForm(): boolean {
//     const isFormValid = this.prescriptionForm.validateForm();
//     if (!isFormValid) {
//       console.error("Prescription form validation failed");
//       toast.error("Please fix validation errors before saving");
//       return false;
//     }
//     return true;
//   }
  
//   // Save prescription modal data (add or update)
//   async savePrescriptionModalData(editingIndex: number | null = null): Promise<boolean> {
//     if (!this.validatePrescriptionModalForm()) {
//       return false;
//     }
    
//     this.prescriptionModalSaveState.isLoading = true;
//     this.prescriptionModalSaveState.isError = false;
    
//     try {
//       const prescriptionRow: PrescriptionRow = {
//         medicineName: this.prescriptionForm.field<string>("medicineName_saved_" + Date.now(), this.prescriptionModalFields.medicineName?.value || ""),
//         dose: this.prescriptionForm.field<string>("dose_saved_" + Date.now(), this.prescriptionModalFields.dose?.value || ""),
//         frequency: this.prescriptionForm.field<string>("frequency_saved_" + Date.now(), this.prescriptionModalFields.frequency?.value || ""),
//         duration: this.prescriptionForm.field<string>("duration_saved_" + Date.now(), this.prescriptionModalFields.duration?.value || ""),
//         route: this.prescriptionForm.field<string>("route_saved_" + Date.now(), this.prescriptionModalFields.route?.value || ""),
//         instructions: this.prescriptionForm.field<string>("instructions_saved_" + Date.now(), this.prescriptionModalFields.instructions?.value || "")
//       };
      
//       if (editingIndex !== null && editingIndex >= 0) {
//         // Update existing prescription
//         this.prescriptionsList[editingIndex] = prescriptionRow;
//         toast.success("Prescription updated successfully");
//       } else {
//         // Add new prescription
//         this.prescriptionsList.push(prescriptionRow);
//         toast.success("Prescription added successfully");
//       }
      
//       this.prescriptionModalSaveState.isLoading = false;
//       this.resetPrescriptionModalFields();
      
//       return true;
//     } catch (error) {
//       this.prescriptionModalSaveState.isLoading = false;
//       this.prescriptionModalSaveState.isError = true;
//       this.prescriptionModalSaveState.error = error as Error;
//       console.error("Error saving prescription:", error);
//       toast.error("Failed to save prescription. Please try again.");
//       return false;
//     }
//   }
  
//   // Remove prescription from list
//   removePrescription(index: number) {
//     if (index >= 0 && index < this.prescriptionsList.length) {
//       this.prescriptionsList.splice(index, 1);
//       toast.success("Prescription removed successfully");
//     }
//   }
  
//   // ============ MODE MANAGEMENT ============
  
//   get isViewMode() {
//     return this.mode === "view";
//   }
  
//   get isAddMode() {
//     return this.mode === "add";
//   }
  
//   get isEditMode() {
//     return this.mode === "edit";
//   }
  
//   get isFormOpen() {
//     return this.mode === "add" || this.mode === "edit";
//   }
  
//   enterAddMode() {
//     this.mode = "add";
//     this.editingConsultationId = null;
//     this.resetForm();
//     // Prefill seenBy with logged-in user's name
//     this.seenBy.set(this.sessionStore.adminUser.fullName);
    
//     // Fetch visit number when entering add mode
//     if (this.currentPatientId) {
//       this.fetchVisitNumber(this.currentPatientId);
//     }
//   }
  
// // Add this to your store.tsx - Replace the enterEditMode method

// enterEditMode(consultationId: string) {
//   if (!this.currentPatientId) {
//     toast.error("Patient ID not found");
//     return;
//   }
  
//   this.mode = "edit";
//   this.editingConsultationId = consultationId;
  
//   // Find the consultation in the already loaded list
//   const consultation = this.consultations.find(
//     c => c.visitHistoryId === Number(consultationId)
//   );
  
//   if (consultation) {
//     // If found in local data, populate directly
//     this.populateForm(consultation);
//   } else {
//     // If not found, try to load from API using visitHistoryId
//     this.loadConsultationByVisitHistoryId(this.currentPatientId, Number(consultationId));
//   }
// }

//   // enterEditMode(consultationId: string) {
//   //   // For edit mode, we need to fetch the consultation data from API
//   //   // The consultationId here should be the visitId
//   //   if (!this.currentPatientId) {
//   //     toast.error("Patient ID not found");
//   //     return;
//   //   }
    
//   //   this.mode = "edit";
//   //   this.editingConsultationId = consultationId;
    
//   //   // Load consultation data from API
//   //   this.loadConsultationByVisitId(this.currentPatientId, Number(consultationId));
//   // }
  
  
//   exitFormMode() {
//     this.mode = "view";
//     this.editingConsultationId = null;
//     this.resetForm();
//   }
  
//   // ============ FORM OPERATIONS ============
  
//   private populateForm(consultation: ConsultationRecord) {
//     this.visitNumber.set(consultation.visitId.toString());
//     this.visitType.set(consultation.consultationMode);
//     this.seenBy.set(consultation.doctorId.toString()); // You may want to fetch doctor name
//     this.chiefComplaints.set(consultation.complaints);
//     this.symptoms.set(consultation.symptoms);
//     this.diagnosis.set(consultation.diagnosis);
//     this.risks.set(consultation.risks);
//     this.planOfManagement.set(consultation.planOfManagement);
//     this.doctorNotes.set(consultation.doctorPrivateNotes);
    
//     // Parse follow-up date
//     if (consultation.followUpDate) {
//       this.followUpDate.set(new Date(consultation.followUpDate));
//     }
    
//     // Load prescriptions
//     this.prescriptionsList = [];
//     if (consultation.prescriptions && consultation.prescriptions.length > 0) {
//       consultation.prescriptions.forEach((prescription) => {
//         const prescriptionRow: PrescriptionRow = {
//           medicineName: this.prescriptionForm.field<string>("medicineName_" + Date.now(), prescription.medName),
//           dose: this.prescriptionForm.field<string>("dose_" + Date.now(), prescription.dose),
//           frequency: this.prescriptionForm.field<string>("frequency_" + Date.now(), prescription.frequency),
//           duration: this.prescriptionForm.field<string>("duration_" + Date.now(), prescription.duration),
//           route: this.prescriptionForm.field<string>("route_" + Date.now(), ""), // Not in API
//           instructions: this.prescriptionForm.field<string>("instructions_" + Date.now(), prescription.instructions)
//         };
//         this.prescriptionsList.push(prescriptionRow);
//       });
//     }
    
//     // Load lab tests and scans
//     if (consultation.investigations && consultation.investigations.length > 0) {
//       const tests = consultation.investigations.map(inv => inv.test).filter(Boolean).join(', ');
//       const scans = consultation.investigations.map(inv => inv.scans).filter(Boolean).join(', ');
//       this.labTests.set(tests);
//       this.scansImaging.set(scans);
//     }
    
//     this.form.captureInitialState();
//   }
  
//   private populateFormFromAPI(consultation: ConsultationRecord) {
//     this.populateForm(consultation);
//   }
  
//   resetForm() {
//     this.visitNumber.set("");
//     this.visitType.set("");
//     this.seenBy.set(this.sessionStore.adminUser.fullName);
//     this.chiefComplaints.set("");
//     this.symptoms.set("");
//     this.diagnosis.set("");
//     this.risks.set("");
//     this.planOfManagement.set("");
//     this.prescriptions.set("");
//     this.doctorNotes.set("");
//     this.visibleToPatient.set(false);
//     this.labTests.set("");
//     this.scansImaging.set("");
//     this.followUpDate.set(null);
    
//     // Reset prescriptions list
//     this.prescriptionsList = [];
//     this.resetPrescriptionModalFields();
    
//     // Capture the current state as the initial state to reset change tracking
//     this.form.captureInitialState();
//   }
  
//   get hasUnsavedChanges(): boolean {
//     return this.form.hasChanges;
//   }
  
//   // ============ CHECKBOX HELPER ============
  
//   get isVisibleToPatientDisabled(): boolean {
//     return !this.doctorNotes.value.trim();
//   }
  
//   // ============ FORM VALIDATION ============
  
//   validateForm(): boolean {
//     const isFormValid = this.form.validateForm();
//     if (!isFormValid) {
//       console.error("Form validation failed");
//       toast.error("Please fix validation errors before saving");
//       return false;
//     }
//     return true;
//   }
  
//   // ============ SEARCH & FILTER ============
  
//   changeSearchQuery(query: string) {
//     this.searchQuery = query;
//     this.filterConsultations();
//   }
  
//   setStatusFilters(values: string[]) {
//     this.statusFilters = values;
//   }
  
//   setDateFilters(from: string, to: string) {
//     this.fromDate = from;
//     this.toDate = to;
//   }
  
//   private filterConsultations() {
//     if (!this.searchQuery.trim()) {
//       this.consultations = [...this.allConsultations];
//     } else {
//       const lowerQuery = this.searchQuery.toLowerCase();
//       this.consultations = this.allConsultations.filter(consultation =>
//         consultation.doctorId.toString().toLowerCase().includes(lowerQuery) ||
//         consultation.consultationMode.toLowerCase().includes(lowerQuery)
//       );
//     }
//     this.totalItems = this.consultations.length;
//     this.currentPage = 1;
//   }
//   async loadConsultationByVisitHistoryId(patientId: number, visitHistoryId: number): Promise<void> {
//   this.loadState.isLoading = true;
//   this.loadState.isError = false;
  
//   try {
//     // First, find in existing consultations
//     const consultation = this.allConsultations.find(
//       c => c.visitHistoryId === visitHistoryId
//     );
    
//     if (consultation) {
//       this.populateForm(consultation);
//       this.loadState.isLoading = false;
//       console.log("Consultation loaded from cache for edit:", consultation);
//       return;
//     }
    
//     // If not in cache, fetch from API
//     // Note: Your API might need a different endpoint to fetch by visitHistoryId
//     // For now, we'll try using the visitId from the consultation
//     const response = await fetch(`${API_BASE_URL}/visit-history/visithistory/${patientId}`, {
//       method: 'GET',
//       headers: {
//         'accept': '*/*'
//       }
//     });
    
//     if (!response.ok) {
//       throw new Error(`Failed to fetch consultation: ${response.status} ${response.statusText}`);
//     }
    
//     const data: ConsultationRecord[] = await response.json();
//     const targetConsultation = data.find(c => c.visitHistoryId === visitHistoryId);
    
//     if (targetConsultation) {
//       this.populateForm(targetConsultation);
//       console.log("Consultation loaded from API for edit:", targetConsultation);
//     } else {
//       throw new Error("Consultation not found");
//     }
    
//     this.loadState.isLoading = false;
//   } catch (error) {
//     this.loadState.isLoading = false;
//     this.loadState.isError = true;
//     this.loadState.error = error as Error;
//     console.error("Error loading consultation:", error);
//     toast.error("Failed to load consultation details");
//   }
// }
//   // ============ DATA OPERATIONS ============
  
//   async loadConsultations(patientId: number) {
//     this.currentPatientId = patientId;
//     this.loadState.isLoading = true;
//     this.loadState.isError = false;
//     this.loadState.isInit = false;
    
//     try {
//       const response = await fetch(`${API_BASE_URL}/visit-history/visithistory/${patientId}`, {
//         method: 'GET',
//         headers: {
//           'accept': '*/*'
//         }
//       });
      
//       if (!response.ok) {
//         throw new Error(`Failed to fetch consultations: ${response.status} ${response.statusText}`);
//       }
      
//       const data: ConsultationRecord[] = await response.json();
      
//       this.allConsultations = data;
//       this.consultations = [...this.allConsultations];
//       this.totalItems = this.consultations.length;
      
//       this.loadState.isLoaded = true;
//       this.loadState.isLoading = false;
//       console.log("Consultations loaded:", data);
//     } catch (error) {
//       this.loadState.isError = true;
//       this.loadState.isLoading = false;
//       this.loadState.error = error as Error;
//       console.error("Error loading consultations:", error);
//       toast.error("Failed to load consultations");
//     }
//   }
  
//   async saveConsultation(): Promise<boolean> {
//     if (this.isAddMode) {
//       return this.addConsultation();
//     } else if (this.isEditMode) {
//       return this.updateConsultation();
//     }
//     return false;
//   }
  
//   private async addConsultation(): Promise<boolean> {
//     // Validate form before submitting
//     const isValid = this.validateForm();
//     if (!isValid) {
//       return false;
//     }
    
//     this.submitState.isLoading = true;
//     this.submitState.isError = false;
    
//     try {
//       // Prepare prescriptions data
//       const prescriptions: PrescriptionData[] = this.prescriptionsList.map(p => ({
//         medName: p.medicineName.value,
//         dose: p.dose.value,
//         frequency: p.frequency.value,
//         duration: p.duration.value,
//         instructions: p.instructions.value
//       }));
      
//       // Prepare investigations data
//       const investigations: InvestigationData[] = [];
//       if (this.labTests.value.trim() || this.scansImaging.value.trim()) {
//         investigations.push({
//           test: this.labTests.value,
//           scans: this.scansImaging.value
//         });
//       }
      
//       // Prepare request body
//       const requestBody = {
//         visitHistoryId: 0, // Will be set by backend
//         visitId: Number(this.visitNumber.value) || 0,
//         appointmentId: 0, // You may need to get this from somewhere
//         consultationMode: this.visitType.value || "string",
//         patientId: this.currentPatientId || 0,
//         doctorId: 0, // You may need to get this from session
//         visitDate: new Date().toISOString(),
//         symptoms: this.symptoms.value,
//         diagnosis: this.diagnosis.value,
//         complaints: this.chiefComplaints.value,
//         risks: this.risks.value,
//         planOfManagement: this.planOfManagement.value,
//         doctorPrivateNotes: this.doctorNotes.value,
//         followUpDate: this.followUpDate.value ? new Date(this.followUpDate.value).toISOString().split('T')[0] : "2025-12-07",
//         prescriptions: prescriptions,
//         investigations: investigations
//       };
      
//       const response = await fetch(`${API_BASE_URL}/visit-history`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'accept': '*/*'
//         },
//         body: JSON.stringify(requestBody)
//       });
      
//       if (!response.ok) {
//         throw new Error(`Failed to save consultation: ${response.status} ${response.statusText}`);
//       }
      
//       const savedData = await response.json();
      
//       // Add to top of both lists
//       this.allConsultations.unshift(savedData);
//       this.consultations.unshift(savedData);
//       this.totalItems = this.consultations.length;
      
//       this.submitState.isLoading = false;
      
//       // Reset form and capture initial state to prevent unsaved changes warning
//       this.resetForm();
      
//       console.log("Consultation added successfully:", savedData);
//       toast.success("Consultation added successfully");
      
//       return true;
//     } catch (error) {
//       this.submitState.isLoading = false;
//       this.submitState.isError = true;
//       this.submitState.error = error as Error;
//       console.error("Error adding consultation:", error);
//       toast.error("Failed to add consultation. Please try again.");
//       return false;
//     }
//   }
  
//   private async updateConsultation(): Promise<boolean> {
//     if (!this.editingConsultationId) {
//       console.error("No consultation selected for editing");
//       toast.error("No consultation selected for editing");
//       return false;
//     }
    
//     // Validate form before submitting
//     const isValid = this.validateForm();
//     if (!isValid) {
//       return false;
//     }
    
//     this.submitState.isLoading = true;
//     this.submitState.isError = false;
    
//     try {
//       // Prepare prescriptions data
//       const prescriptions: PrescriptionData[] = this.prescriptionsList.map(p => ({
//         medName: p.medicineName.value,
//         dose: p.dose.value,
//         frequency: p.frequency.value,
//         duration: p.duration.value,
//         instructions: p.instructions.value
//       }));
      
//       // Prepare investigations data
//       const investigations: InvestigationData[] = [];
//       if (this.labTests.value.trim() || this.scansImaging.value.trim()) {
//         investigations.push({
//           test: this.labTests.value,
//           scans: this.scansImaging.value
//         });
//       }
      
//       // Prepare request body
//       const requestBody = {
//         visitHistoryId: Number(this.editingConsultationId),
//         visitId: Number(this.visitNumber.value) || 0,
//         appointmentId: 0, // You may need to preserve this from original data
//         consultationMode: this.visitType.value || "string",
//         patientId: this.currentPatientId || 0,
//         doctorId: 0, // You may need to preserve this from original data
//         visitDate: new Date().toISOString(),
//         symptoms: this.symptoms.value,
//         diagnosis: this.diagnosis.value,
//         complaints: this.chiefComplaints.value,
//         risks: this.risks.value,
//         planOfManagement: this.planOfManagement.value,
//         doctorPrivateNotes: this.doctorNotes.value,
//         followUpDate: this.followUpDate.value ? new Date(this.followUpDate.value).toISOString().split('T')[0] : "2025-12-07",
//         prescriptions: prescriptions,
//         investigations: investigations
//       };
      
//       const response = await fetch(`${API_BASE_URL}/visit-history`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'accept': '*/*'
//         },
//         body: JSON.stringify(requestBody)
//       });
      
//       if (!response.ok) {
//         throw new Error(`Failed to update consultation: ${response.status} ${response.statusText}`);
//       }
      
//       const updatedData = await response.json();
      
//       // Update in both lists
//       const index = this.consultations.findIndex(c => c.visitHistoryId === Number(this.editingConsultationId));
//       if (index !== -1) {
//         this.consultations[index] = updatedData;
//       }
      
//       const allIndex = this.allConsultations.findIndex(c => c.visitHistoryId === Number(this.editingConsultationId));
//       if (allIndex !== -1) {
//         this.allConsultations[allIndex] = updatedData;
//       }
      
//       this.submitState.isLoading = false;
      
//       // Reset form and capture initial state to prevent unsaved changes warning
//       this.resetForm();
      
//       console.log("Consultation updated successfully:", updatedData);
//       toast.success("Consultation updated successfully");
      
//       return true;
//     } catch (error) {
//       this.submitState.isLoading = false;
//       this.submitState.isError = true;
//       this.submitState.error = error as Error;
//       console.error("Error updating consultation:", error);
//       toast.error("Failed to update consultation. Please try again.");
//       return false;
//     }
//   }
  
//   // ============ PAGINATION ============
  
//   changePage(page: number) {
//     this.currentPage = page;
//     if (this.currentPatientId) {
//       this.loadConsultations(this.currentPatientId);
//     }
//   }
  
//   changePageSize(size: number) {
//     this.pageSize = size;
//     this.currentPage = 1;
//     if (this.currentPatientId) {
//       this.loadConsultations(this.currentPatientId);
//     }
//   }
// }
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
  buildFollowUpDateValidator
} from "@/domain/validation/consultform-validation";

export interface ConsultationRecord {
  visitHistoryId: number;
  visitId: number;
  appointmentId: number;
  consultationMode: string;
  patientId: number;
  doctorId: number;
  visitDate: string;
  symptoms: string;
  diagnosis: string;
  complaints: string;
  risks: string;
  planOfManagement: string;
  doctorPrivateNotes: string;
  followUpDate: string;
  prescriptions: PrescriptionData[];
  investigations: InvestigationData[];
}

export interface PrescriptionData {
  id?: number;
  patientId?: number;
  doctorId?: number;
  noteId?: number;
  visitDate?: string;
  medName: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions: string;
  url?: string;
}

export interface InvestigationData {
  id?: number;
  patientId?: number;
  doctorId?: number;
  noteId?: number;
  prescribedAt?: string;
  test: string;
  scans: string;
  doctorPresUrl?: string;
  testUpdatedStatus?: string;
  scanUpdatedStatus?: string;
}

export interface PrescriptionRow {
  medicineName: FieldState<string>;
  dose: FieldState<string>;
  frequency: FieldState<string>;
  duration: FieldState<string>;
  route: FieldState<string>;
  instructions: FieldState<string>;
}

type FormMode = "view" | "add" | "edit";

// API Configuration
const API_BASE_URL = "http://45.194.46.34:20040/dev/api/api";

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
  
  // Visit Number Load State
  visitNumberLoadState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };
  
  // Submit State
  submitState = {
    isLoading: false,
    isError: false,
    error: null as Error | null
  };
  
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
  
  private setupReactions() {
    // Auto-uncheck "Visible to Patient" when Doctor Notes is cleared
    reaction(
      () => this.doctorNotes.value,
      (newValue: string) => {
        if (!newValue || !newValue.trim() && this.visibleToPatient.value) {
          this.visibleToPatient.set(false);
        }
      }
    );
  }
  
  private initFields() {
    // Visit Number - optional field with validation
    this.visitNumber = this.form.field<string>("visitNumber", "", {
      validator: buildVisitNumberValidator({ label: "Visit Number" })
    });
    
    // Visit Type - optional field, no validation
    this.visitType = this.form.field<string>("visitType", "", {
      validator: buildVisitTypeValidator({ label: "Visit Type" })
    });
    
    // Seen By (Doctor Name) - optional field with validation
    this.seenBy = this.form.field<string>("seenBy", "", {
      validator: buildSeenByValidator({ label: "Seen By (Doctor)" })
    });
    
    // Chief Complaints - optional field with validation
    this.chiefComplaints = this.form.field<string>("chiefComplaints", "", {
      validator: buildChiefComplaintsValidator({ label: "Chief Complaints" })
    });
    
    // Symptoms - optional field with validation
    this.symptoms = this.form.field<string>("symptoms", "", {
      validator: buildSymptomsValidator({ label: "Symptoms" })
    });
    
    // Diagnosis - optional field with validation
    this.diagnosis = this.form.field<string>("diagnosis", "", {
      validator: buildDiagnosisValidator({ label: "Diagnosis" })
    });
    
    // Risks - optional field with validation
    this.risks = this.form.field<string>("risks", "", {
      validator: buildRisksconsultValidator({ label: "Risks" })
    });
    
    // Plan of Management - optional field with validation
    this.planOfManagement = this.form.field<string>("planOfManagement", "", {
      validator: buildPlanOfManagementValidator({ label: "Plan of Management" })
    });
    
    // Prescriptions - optional field with validation
    this.prescriptions = this.form.field<string>("prescriptions", "", {
      validator: buildPrescriptionsValidator({ label: "Prescriptions" })
    });
    
    // Doctor Notes - optional field with validation
    this.doctorNotes = this.form.field<string>("doctorNotes", "", {
      validator: buildDoctorNotesValidator({ label: "Doctor Notes" })
    });
    
    // Visible to Patient - boolean field with custom validation
    this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false, {
      validator: composeRules<boolean>([
        (value: boolean | null | undefined) => {
          // If checkbox is checked but doctor notes is empty, show error
          const notesValue = this.doctorNotes.value;
          if (value && (!notesValue || !notesValue.trim())) {
            return "Doctor Notes must be filled before making it visible to patient";
          }
          return null;
        }
      ])
    });
    
    // Lab Tests - optional field with validation
    this.labTests = this.form.field<string>("labTests", "", {
      validator: buildLabTestsValidator({ label: "Lab Tests" })
    });
    
    // Scans/Imaging - optional field with validation
    this.scansImaging = this.form.field<string>("scansImaging", "", {
      validator: buildScansImagingValidator({ label: "Scans/Imaging" })
    });
    
    // Follow-up Date - optional date field
    this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
      validator: buildFollowUpDateValidator({ label: "Follow-up Date" })
    });
  }
  
  // ============ API: FETCH VISIT NUMBER ============
  
  async fetchVisitNumber(patientId: number): Promise<void> {
    this.visitNumberLoadState.isLoading = true;
    this.visitNumberLoadState.isError = false;
    this.visitNumberLoadState.error = null;
    
    try {
      const response = await fetch(`${API_BASE_URL}/visit-history/${patientId}`, {
        method: 'GET',
        headers: {
          'accept': '*/*'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch visit number: ${response.status} ${response.statusText}`);
      }
      
      const visitNumber = await response.text(); // API returns plain text (number)
      
      // Set the visit number in the form field
      this.visitNumber.set(visitNumber);
      this.visitNumber.validate();
      
      this.visitNumberLoadState.isLoading = false;
      console.log("Visit number loaded:", visitNumber);
    } catch (error) {
      this.visitNumberLoadState.isLoading = false;
      this.visitNumberLoadState.isError = true;
      this.visitNumberLoadState.error = error as Error;
      console.error("Error fetching visit number:", error);
      toast.error("Failed to load visit number");
    }
  }
  
  // ============ API: LOAD CONSULTATION BY VISIT HISTORY ID ============
  async loadConsultationByVisitHistoryId(patientId: number, visitHistoryId: number): Promise<void> {
  this.loadState.isLoading = true;
  this.loadState.isError = false;
  
  try {
    console.log("Fetching consultation for visitHistoryId:", visitHistoryId);
    
    // First, ensure we have all consultations loaded
    if (this.allConsultations.length === 0) {
      await this.loadConsultations(patientId);
    }
    
    // Find the consultation
    const targetConsultation = this.allConsultations.find(
      c => c.visitHistoryId === visitHistoryId
    );
    
    if (targetConsultation) {
      console.log("Found consultation:", targetConsultation);
      this.populateForm(targetConsultation);
      this.loadState.isLoading = false;
      this.loadState.isLoaded = true;
    } else {
      throw new Error(`Consultation with visitHistoryId ${visitHistoryId} not found`);
    }
  } catch (error) {
    this.loadState.isLoading = false;
    this.loadState.isError = true;
    this.loadState.error = error as Error;
    console.error("Error loading consultation:", error);
    toast.error("Failed to load consultation details");
  }
}

  // async loadConsultationByVisitHistoryId(patientId: number, visitHistoryId: number): Promise<void> {
  //   this.loadState.isLoading = true;
  //   this.loadState.isError = false;
    
  //   try {
  //     console.log("Fetching consultation by visitHistoryId:", visitHistoryId);
      
  //     // Fetch all consultations and find the one we need
  //     const response = await fetch(`${API_BASE_URL}/visit-history/visithistory/${patientId}`, {
  //       method: 'GET',
  //       headers: {
  //         'accept': '*/*'
  //       }
  //     });
      
  //     if (!response.ok) {
  //       throw new Error(`Failed to fetch consultation: ${response.status} ${response.statusText}`);
  //     }
      
  //     const data: ConsultationRecord[] = await response.json();
  //     const targetConsultation = data.find(c => c.visitHistoryId === visitHistoryId);
      
  //     if (targetConsultation) {
  //       console.log("Found consultation in API response:", targetConsultation);
  //       this.populateForm(targetConsultation);
  //     } else {
  //       throw new Error(`Consultation with visitHistoryId ${visitHistoryId} not found`);
  //     }
      
  //     this.loadState.isLoading = false;
  //   } catch (error) {
  //     this.loadState.isLoading = false;
  //     this.loadState.isError = true;
  //     this.loadState.error = error as Error;
  //     console.error("Error loading consultation:", error);
  //     toast.error("Failed to load consultation details");
  //   }
  // }
  
  // ============ PRESCRIPTION MANAGEMENT ============
  
  // Initialize prescription modal fields
  initializePrescriptionModalFields() {
    this.prescriptionModalFields = {
      medicineName: this.prescriptionForm.field<string>("medicineName", "", {
        validator: composeRules<string>([
          (value) => {
            if (!value || !value.trim()) {
              return "Medicine name is required";
            }
            if (value.trim().length < 2) {
              return "Medicine name must be at least 2 characters";
            }
            if (value.trim().length > 200) {
              return "Medicine name must not exceed 200 characters";
            }
            return null;
          }
        ])
      }),
      dose: this.prescriptionForm.field<string>("dose", "", {
        validator: composeRules<string>([
          (value) => {
            if (value && value.trim().length > 100) {
              return "Dose must not exceed 100 characters";
            }
            return null;
          }
        ])
      }),
      frequency: this.prescriptionForm.field<string>("frequency", "", {
        validator: composeRules<string>([
          (value) => {
            if (value && value.trim().length > 100) {
              return "Frequency must not exceed 100 characters";
            }
            return null;
          }
        ])
      }),
      duration: this.prescriptionForm.field<string>("duration", "", {
        validator: composeRules<string>([
          (value) => {
            if (value && value.trim().length > 100) {
              return "Duration must not exceed 100 characters";
            }
            return null;
          }
        ])
      }),
      route: this.prescriptionForm.field<string>("route", "", {
        validator: composeRules<string>([
          (value) => {
            if (value && value.trim().length > 100) {
              return "Route must not exceed 100 characters";
            }
            return null;
          }
        ])
      }),
      instructions: this.prescriptionForm.field<string>("instructions", "", {
        validator: composeRules<string>([
          (value) => {
            if (value && value.trim().length > 500) {
              return "Instructions must not exceed 500 characters";
            }
            return null;
          }
        ])
      })
    };
    
    this.prescriptionForm.captureInitialState();
  }
  
  // Populate prescription modal fields for editing
  populatePrescriptionModalFields(row: PrescriptionRow) {
    if (this.prescriptionModalFields.medicineName) {
      this.prescriptionModalFields.medicineName.set(row.medicineName.value);
    }
    if (this.prescriptionModalFields.dose) {
      this.prescriptionModalFields.dose.set(row.dose.value);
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
  
  // Reset prescription modal fields
  resetPrescriptionModalFields() {
    if (this.prescriptionModalFields.medicineName) {
      this.prescriptionModalFields.medicineName.set("");
    }
    if (this.prescriptionModalFields.dose) {
      this.prescriptionModalFields.dose.set("");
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
  
  // Check if prescription modal has unsaved changes
  get hasUnsavedPrescriptionModalChanges(): boolean {
    return this.prescriptionForm.hasChanges;
  }
  
  // Validate prescription modal form
  validatePrescriptionModalForm(): boolean {
    const isFormValid = this.prescriptionForm.validateForm();
    if (!isFormValid) {
      console.error("Prescription form validation failed");
      toast.error("Please fix validation errors before saving");
      return false;
    }
    return true;
  }
  
  // Save prescription modal data (add or update)
  async savePrescriptionModalData(editingIndex: number | null = null): Promise<boolean> {
    if (!this.validatePrescriptionModalForm()) {
      return false;
    }
    
    this.prescriptionModalSaveState.isLoading = true;
    this.prescriptionModalSaveState.isError = false;
    
    try {
      const prescriptionRow: PrescriptionRow = {
        medicineName: this.prescriptionForm.field<string>("medicineName_saved_" + Date.now(), this.prescriptionModalFields.medicineName?.value || ""),
        dose: this.prescriptionForm.field<string>("dose_saved_" + Date.now(), this.prescriptionModalFields.dose?.value || ""),
        frequency: this.prescriptionForm.field<string>("frequency_saved_" + Date.now(), this.prescriptionModalFields.frequency?.value || ""),
        duration: this.prescriptionForm.field<string>("duration_saved_" + Date.now(), this.prescriptionModalFields.duration?.value || ""),
        route: this.prescriptionForm.field<string>("route_saved_" + Date.now(), this.prescriptionModalFields.route?.value || ""),
        instructions: this.prescriptionForm.field<string>("instructions_saved_" + Date.now(), this.prescriptionModalFields.instructions?.value || "")
      };
      
      if (editingIndex !== null && editingIndex >= 0) {
        // Update existing prescription
        this.prescriptionsList[editingIndex] = prescriptionRow;
        toast.success("Prescription updated successfully");
      } else {
        // Add new prescription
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
  
  // Remove prescription from list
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
    // Prefill seenBy with logged-in user's name
    this.seenBy.set(this.sessionStore.adminUser.fullName);
    
    // Fetch visit number when entering add mode
    if (this.currentPatientId) {
      this.fetchVisitNumber(this.currentPatientId);
    }
  }
  enterEditMode(consultationId: string) {
  if (!this.currentPatientId) {
    toast.error("Patient ID not found");
    return;
  }
  
  console.log("Entering edit mode for consultation:", consultationId);
  
  this.mode = "edit";
  this.editingConsultationId = consultationId;
  
  // Find the consultation in the already loaded list
  const consultation = this.allConsultations.find(
    c => c.visitHistoryId === Number(consultationId)
  );
  
  if (consultation) {
    console.log("Found consultation in loaded data:", consultation);
    this.populateForm(consultation);
  } else {
    console.warn("Consultation not found in loaded data, fetching from API...");
    // If not found, load from API
    this.loadConsultationByVisitHistoryId(this.currentPatientId, Number(consultationId));
  }
}
  // enterEditMode(consultationId: string) {
  //   if (!this.currentPatientId) {
  //     toast.error("Patient ID not found");
  //     return;
  //   }
    
  //   console.log("Entering edit mode for consultation:", consultationId);
    
  //   this.mode = "edit";
  //   this.editingConsultationId = consultationId;
    
  //   // Find the consultation in the already loaded list
  //   const consultation = this.allConsultations.find(
  //     c => c.visitHistoryId === Number(consultationId)
  //   );
    
  //   if (consultation) {
  //     console.log("Found consultation in loaded data:", consultation);
  //     // If found in local data, populate directly
  //     this.populateForm(consultation);
  //   } else {
  //     console.warn("Consultation not found in loaded data, attempting to fetch...");
  //     // If not found, try to load from API
  //     this.loadConsultationByVisitHistoryId(this.currentPatientId, Number(consultationId));
  //   }
  // }
  
  exitFormMode() {
    this.mode = "view";
    this.editingConsultationId = null;
    this.resetForm();
  }
  
  // ============ FORM OPERATIONS ============
  
  
  private populateForm(consultation: ConsultationRecord) {
    this.visitNumber.set(consultation.visitId?.toString() || "");
    this.visitType.set(consultation.consultationMode || "");
    this.seenBy.set(consultation.doctorId?.toString() || "");
    this.chiefComplaints.set(consultation.complaints || "");
    this.symptoms.set(consultation.symptoms || "");
    this.diagnosis.set(consultation.diagnosis || "");
    this.risks.set(consultation.risks || "");
    this.planOfManagement.set(consultation.planOfManagement || "");
    this.doctorNotes.set(consultation.doctorPrivateNotes || "");
    
    // Parse follow-up date
    if (consultation.followUpDate) {
      try {
        this.followUpDate.set(new Date(consultation.followUpDate));
      } catch (e) {
        this.followUpDate.set(null);
      }
    } else {
      this.followUpDate.set(null);
    }
    
    // Load prescriptions - Clear existing first
    this.prescriptionsList = [];
    if (consultation.prescriptions && Array.isArray(consultation.prescriptions) && consultation.prescriptions.length > 0) {
      consultation.prescriptions.forEach((prescription, index) => {
        const prescriptionRow: PrescriptionRow = {
          medicineName: this.prescriptionForm.field<string>(
            "medicineName_loaded_" + index + "_" + Date.now(), 
            prescription.medName || ""
          ),
          dose: this.prescriptionForm.field<string>(
            "dose_loaded_" + index + "_" + Date.now(), 
            prescription.dose || ""
          ),
          frequency: this.prescriptionForm.field<string>(
            "frequency_loaded_" + index + "_" + Date.now(), 
            prescription.frequency || ""
          ),
          duration: this.prescriptionForm.field<string>(
            "duration_loaded_" + index + "_" + Date.now(), 
            prescription.duration || ""
          ),
          route: this.prescriptionForm.field<string>(
            "route_loaded_" + index + "_" + Date.now(), 
            ""
          ),
          instructions: this.prescriptionForm.field<string>(
            "instructions_loaded_" + index + "_" + Date.now(), 
            prescription.instructions || ""
          )
        };
        this.prescriptionsList.push(prescriptionRow);
      });
    }
    
    // Load lab tests and scans
    if (consultation.investigations && Array.isArray(consultation.investigations) && consultation.investigations.length > 0) {
      const tests = consultation.investigations
        .map(inv => inv.test)
        .filter(Boolean)
        .join(', ');
      const scans = consultation.investigations
        .map(inv => inv.scans)
        .filter(Boolean)
        .join(', ');
      this.labTests.set(tests || "");
      this.scansImaging.set(scans || "");
    } else {
      this.labTests.set("");
      this.scansImaging.set("");
    }
    
    // Capture initial state after populating
    this.form.captureInitialState();
    console.log("Form populated with consultation data:", {
      visitHistoryId: consultation.visitHistoryId,
      prescriptionsCount: this.prescriptionsList.length
    });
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
    
    // Reset prescriptions list
    this.prescriptionsList = [];
    this.resetPrescriptionModalFields();
    
    // Capture the current state as the initial state to reset change tracking
    this.form.captureInitialState();
  }
  
  get hasUnsavedChanges(): boolean {
    return this.form.hasChanges;
  }
  
  // ============ CHECKBOX HELPER ============
  
  get isVisibleToPatientDisabled(): boolean {
    const notesValue = this.doctorNotes.value;
    return !notesValue || !notesValue.trim();
  }
  
  // ============ FORM VALIDATION ============
  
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
        consultation.consultationMode.toLowerCase().includes(lowerQuery)
      );
    }
    this.totalItems = this.consultations.length;
    this.currentPage = 1;
  }
  
  // ============ DATA OPERATIONS ============
  
  async loadConsultations(patientId: number) {
    this.currentPatientId = patientId;
    this.loadState.isLoading = true;
    this.loadState.isError = false;
    this.loadState.isInit = false;
    
    try {
      const response = await fetch(`${API_BASE_URL}/visit-history/visithistory/${patientId}`, {
        method: 'GET',
        headers: {
          'accept': '*/*'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch consultations: ${response.status} ${response.statusText}`);
      }
      
      const data: ConsultationRecord[] = await response.json();
      
      this.allConsultations = data;
      this.consultations = [...this.allConsultations];
      this.totalItems = this.consultations.length;
      
      this.loadState.isLoaded = true;
      this.loadState.isLoading = false;
      console.log("Consultations loaded:", data);
    } catch (error) {
      this.loadState.isError = true;
      this.loadState.isLoading = false;
      this.loadState.error = error as Error;
      console.error("Error loading consultations:", error);
      toast.error("Failed to load consultations");
    }
  }
  
  async saveConsultation(): Promise<boolean> {
    if (this.isAddMode) {
      return this.addConsultation();
    } else if (this.isEditMode) {
      return this.updateConsultation();
    }
    return false;
  }
  
  private async addConsultation(): Promise<boolean> {
    // Validate form before submitting
    const isValid = this.validateForm();
    if (!isValid) {
      return false;
    }
    
    this.submitState.isLoading = true;
    this.submitState.isError = false;
    
    try {
      // Prepare prescriptions data
      const prescriptions: PrescriptionData[] = this.prescriptionsList.map(p => ({
        medName: p.medicineName.value,
        dose: p.dose.value,
        frequency: p.frequency.value,
        duration: p.duration.value,
        instructions: p.instructions.value
      }));
      
      // Prepare investigations data
      const investigations: InvestigationData[] = [];
      if (this.labTests.value.trim() || this.scansImaging.value.trim()) {
        investigations.push({
          test: this.labTests.value,
          scans: this.scansImaging.value
        });
      }
      
      // Prepare request body
      const requestBody = {
        visitHistoryId: 0, // Will be set by backend
        visitId: Number(this.visitNumber.value) || 0,
        appointmentId: 0, // You may need to get this from somewhere
        consultationMode: this.visitType.value || "string",
        patientId: this.currentPatientId || 0,
        doctorId: 0, // You may need to get this from session
        visitDate: new Date().toISOString(),
        symptoms: this.symptoms.value,
        diagnosis: this.diagnosis.value,
        complaints: this.chiefComplaints.value,
        risks: this.risks.value,
        planOfManagement: this.planOfManagement.value,
        doctorPrivateNotes: this.doctorNotes.value,
        followUpDate: this.followUpDate.value ? new Date(this.followUpDate.value).toISOString().split('T')[0] : "2025-12-07",
        prescriptions: prescriptions,
        investigations: investigations
      };
      
      const response = await fetch(`${API_BASE_URL}/visit-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': '*/*'
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        throw new Error(`Failed to save consultation: ${response.status} ${response.statusText}`);
      }
      
      const savedData = await response.json();
      
      // Add to top of both lists
      this.allConsultations.unshift(savedData);
      this.consultations.unshift(savedData);
      this.totalItems = this.consultations.length;
      
      this.submitState.isLoading = false;
      
      // Reset form and capture initial state to prevent unsaved changes warning
      this.resetForm();
      
      console.log("Consultation added successfully:", savedData);
      toast.success("Consultation added successfully");
      
      return true;
    } catch (error) {
      this.submitState.isLoading = false;
      this.submitState.isError = true;
      this.submitState.error = error as Error;
      console.error("Error adding consultation:", error);
      toast.error("Failed to add consultation. Please try again.");
      return false;
    }
  }
  
  private async updateConsultation(): Promise<boolean> {
    if (!this.editingConsultationId) {
      console.error("No consultation selected for editing");
      toast.error("No consultation selected for editing");
      return false;
    }
    
    // Validate form before submitting
    const isValid = this.validateForm();
    if (!isValid) {
      return false;
    }
    
    this.submitState.isLoading = true;
    this.submitState.isError = false;
    
    try {
      // Find the original consultation to preserve certain fields
      const originalConsultation = this.allConsultations.find(
        c => c.visitHistoryId === Number(this.editingConsultationId)
      );
      
      // Prepare prescriptions data
      const prescriptions: PrescriptionData[] = this.prescriptionsList.map(p => ({
        medName: p.medicineName.value,
        dose: p.dose.value,
        frequency: p.frequency.value,
        duration: p.duration.value,
        instructions: p.instructions.value
      }));
      
      // Prepare investigations data
      const investigations: InvestigationData[] = [];
      if (this.labTests.value.trim() || this.scansImaging.value.trim()) {
        investigations.push({
          test: this.labTests.value,
          scans: this.scansImaging.value
        });
      }
      
      // Prepare request body
      const requestBody = {
        visitHistoryId: Number(this.editingConsultationId),
        visitId: originalConsultation?.visitId || Number(this.visitNumber.value) || 0,
        appointmentId: originalConsultation?.appointmentId || 0,
        consultationMode: this.visitType.value || "string",
        patientId: this.currentPatientId || 0,
        doctorId: originalConsultation?.doctorId || 0,
        visitDate: originalConsultation?.visitDate || new Date().toISOString(),
        symptoms: this.symptoms.value,
        diagnosis: this.diagnosis.value,
        complaints: this.chiefComplaints.value,
        risks: this.risks.value,
        planOfManagement: this.planOfManagement.value,
        doctorPrivateNotes: this.doctorNotes.value,
        followUpDate: this.followUpDate.value 
          ? new Date(this.followUpDate.value).toISOString().split('T')[0] 
          : "2025-12-07",
        prescriptions: prescriptions,
        investigations: investigations
      };
      
      console.log("Updating consultation with data:", requestBody);
      
      const response = await fetch(`${API_BASE_URL}/visit-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': '*/*'
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update consultation: ${response.status} ${response.statusText}`);
      }
      
      const updatedData = await response.json();
      
      // Update in both lists
      const index = this.consultations.findIndex(
        c => c.visitHistoryId === Number(this.editingConsultationId)
      );
      if (index !== -1) {
        this.consultations[index] = updatedData;
      }
      
      const allIndex = this.allConsultations.findIndex(
        c => c.visitHistoryId === Number(this.editingConsultationId)
      );
      if (allIndex !== -1) {
        this.allConsultations[allIndex] = updatedData;
      }
      
      this.submitState.isLoading = false;
      
      // Reset form and capture initial state to prevent unsaved changes warning
      this.resetForm();
      
      console.log("Consultation updated successfully:", updatedData);
      toast.success("Consultation updated successfully");
      
      return true;
    } catch (error) {
      this.submitState.isLoading = false;
      this.submitState.isError = true;
      this.submitState.error = error as Error;
      console.error("Error updating consultation:", error);
      toast.error("Failed to update consultation. Please try again.");
      return false;
    }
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