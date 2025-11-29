// // import { FieldsController } from "@/ui/forms/fields-controller";
// // import type { FieldState } from "@/ui/forms/field-state";
// // import { makeAutoObservable, reaction } from "mobx";
// // import type { SessionStore } from "@/features/session/store";
// // import { composeRules } from "@/core/validation/validator";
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
// //     isInit: false,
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
// //     this.visitType = this.form.field<string>("visitType", "Online", {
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
// //     this.visitType.set("Online");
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
// //     this.form.reset();
// //   }
  
// //   get hasUnsavedChanges(): boolean {
// //     return this.form.hasChanges;
// //   }
  
// //   // ============ CHECKBOX HELPER ============
  
// //   /**
// //    * Helper computed property to check if "Visible to Patient" checkbox should be disabled
// //    */
// //   get isVisibleToPatientDisabled(): boolean {
// //     return !this.doctorNotes.value.trim();
// //   }
  
// //   // ============ FORM VALIDATION ============
  
// //   validateForm(): boolean {
// //     const isFormValid = this.form.validateForm();
// //     if (!isFormValid) {
// //       console.error("Form validation failed");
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
// //     this.loadState.isInit = true;
    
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
// //     } catch (error) {
// //       this.loadState.isError = true;
// //       this.loadState.isLoading = false;
// //       this.loadState.error = error as Error;
// //       console.error("Error loading consultations:", error);
// //     }
// //   }
  
// //   async saveConsultation() {
// //     if (this.isAddMode) {
// //       return this.addConsultation();
// //     } else if (this.isEditMode) {
// //       return this.updateConsultation();
// //     }
// //   }
  
// //   private async addConsultation() {
// //     // Validate form before submitting
// //     const isValid = this.validateForm();
// //     if (!isValid) {
// //       return;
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
// //       this.exitFormMode();
      
// //       console.log("Consultation added successfully");
// //     } catch (error) {
// //       this.submitState.isLoading = false;
// //       this.submitState.isError = true;
// //       this.submitState.error = error as Error;
// //       console.error("Error adding consultation:", error);
// //       throw error;
// //     }
// //   }
  
// //   private async updateConsultation() {
// //     if (!this.editingConsultationId) {
// //       console.error("No consultation selected for editing");
// //       return;
// //     }
    
// //     // Validate form before submitting
// //     const isValid = this.validateForm();
// //     if (!isValid) {
// //       return;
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
// //       this.exitFormMode();
      
// //       console.log("Consultation updated successfully");
// //     } catch (error) {
// //       this.submitState.isLoading = false;
// //       this.submitState.isError = true;
// //       this.submitState.error = error as Error;
// //       console.error("Error updating consultation:", error);
// //       throw error;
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
// import { toast } from "sonner"; // Import toast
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
//   id: string;
//   visitNumber: string;
//   visitType: string;
//   seenBy: string;
//   chiefComplaints: string;
//   symptoms: string;
//   diagnosis: string;
//   risks: string;
//   planOfManagement: string;
//   prescriptions: string;
//   doctorNotes: string;
//   visibleToPatient: boolean;
//   labTests: string;
//   scansImaging: string;
//   followUpDate: Date | null;
//   createdAt: Date;
// }

// type FormMode = "view" | "add" | "edit";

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
//     isInit: false,
//     isLoading: false,
//     isError: false,
//     isLoaded: false,
//     error: new Error("No error")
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
//     this.visitType = this.form.field<string>("visitType", "Online", {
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
//   }
  
//   enterEditMode(consultationId: string) {
//     const consultation = this.consultations.find(c => c.id === consultationId);
//     if (!consultation) {
//       console.error("Consultation not found:", consultationId);
//       toast.error("Consultation not found");
//       return;
//     }
    
//     this.mode = "edit";
//     this.editingConsultationId = consultationId;
//     this.populateForm(consultation);
//   }
  
//   exitFormMode() {
//     this.mode = "view";
//     this.editingConsultationId = null;
//     this.resetForm();
//   }
  
//   // ============ FORM OPERATIONS ============
  
//   private populateForm(consultation: ConsultationRecord) {
//     this.visitNumber.set(consultation.visitNumber);
//     this.visitType.set(consultation.visitType);
//     this.seenBy.set(consultation.seenBy);
//     this.chiefComplaints.set(consultation.chiefComplaints);
//     this.symptoms.set(consultation.symptoms);
//     this.diagnosis.set(consultation.diagnosis);
//     this.risks.set(consultation.risks);
//     this.planOfManagement.set(consultation.planOfManagement);
//     this.prescriptions.set(consultation.prescriptions);
//     this.doctorNotes.set(consultation.doctorNotes);
//     this.visibleToPatient.set(consultation.visibleToPatient);
//     this.labTests.set(consultation.labTests);
//     this.scansImaging.set(consultation.scansImaging);
//     this.followUpDate.set(consultation.followUpDate);
//     this.form.captureInitialState();
//   }
  
//   resetForm() {
//     this.visitNumber.set("");
//     this.visitType.set("Online");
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
//     this.form.reset();
//   }
  
//   get hasUnsavedChanges(): boolean {
//     return this.form.hasChanges;
//   }
  
//   // ============ CHECKBOX HELPER ============
  
//   /**
//    * Helper computed property to check if "Visible to Patient" checkbox should be disabled
//    */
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
//         consultation.seenBy.toLowerCase().includes(lowerQuery)
//       );
//     }
//     this.totalItems = this.consultations.length;
//     this.currentPage = 1;
//   }
  
//   // ============ DATA OPERATIONS ============
  
//   async loadConsultations(patientId: number) {
//     this.currentPatientId = patientId;
//     this.loadState.isLoading = true;
//     this.loadState.isError = false;
//     this.loadState.isInit = true;
    
//     try {
//       // TODO: Replace with actual API call
//       // Mock data for development
//       this.allConsultations = [
//         {
//           id: "1",
//           visitNumber: "V-2024-001",
//           visitType: "Online",
//           seenBy: "Dr. Sarah Johnson",
//           chiefComplaints: "Persistent headache and dizziness for 3 days",
//           symptoms: "Severe headache, dizziness, nausea, sensitivity to light",
//           diagnosis: "Migraine with aura, likely stress-induced",
//           risks: "Potential for chronic migraine if not managed properly",
//           planOfManagement: "Pain management, stress reduction techniques, lifestyle modifications",
//           prescriptions: "Sumatriptan 50mg as needed, Paracetamol 500mg for mild pain",
//           doctorNotes: "Patient reports increased work stress. Advised to maintain sleep schedule and hydration.",
//           visibleToPatient: true,
//           labTests: "Complete Blood Count (CBC), Blood pressure monitoring",
//           scansImaging: "CT scan if symptoms persist beyond 2 weeks",
//           followUpDate: new Date(2024, 11, 15),
//           createdAt: new Date(2024, 10, 20)
//         },
//         {
//           id: "2",
//           visitNumber: "V-2024-002",
//           visitType: "Online",
//           seenBy: "Dr. Michael Chen",
//           chiefComplaints: "Chest pain and shortness of breath",
//           symptoms: "Intermittent chest pain, difficulty breathing during exertion",
//           diagnosis: "Suspected angina, requires further cardiac evaluation",
//           risks: "Risk of myocardial infarction if left untreated",
//           planOfManagement: "Immediate ECG, stress test, lifestyle modifications, medication",
//           prescriptions: "Aspirin 81mg daily, Nitroglycerin as needed",
//           doctorNotes: "Patient has family history of heart disease. Urgent follow-up required.",
//           visibleToPatient: true,
//           labTests: "Cardiac enzymes, Lipid panel, ECG",
//           scansImaging: "Echocardiogram, Stress test",
//           followUpDate: new Date(2024, 11, 5),
//           createdAt: new Date(2024, 10, 15)
//         },
//       ];
//       this.consultations = [...this.allConsultations];
//       this.totalItems = this.consultations.length;
      
//       this.loadState.isLoaded = true;
//       this.loadState.isLoading = false;
//       toast.success("Consultations loaded successfully");
//     } catch (error) {
//       this.loadState.isError = true;
//       this.loadState.isLoading = false;
//       this.loadState.error = error as Error;
//       console.error("Error loading consultations:", error);
//       toast.error("Failed to load consultations");
//     }
//   }
  
//   async saveConsultation() {
//     if (this.isAddMode) {
//       return this.addConsultation();
//     } else if (this.isEditMode) {
//       return this.updateConsultation();
//     }
//   }
  
//   private async addConsultation() {
//     // Validate form before submitting
//     const isValid = this.validateForm();
//     if (!isValid) {
//       return;
//     }
    
//     this.submitState.isLoading = true;
//     this.submitState.isError = false;
    
//     try {
//       const newConsultation: ConsultationRecord = {
//         id: Date.now().toString(),
//         visitNumber: this.visitNumber.value,
//         visitType: this.visitType.value,
//         seenBy: this.seenBy.value,
//         chiefComplaints: this.chiefComplaints.value,
//         symptoms: this.symptoms.value,
//         diagnosis: this.diagnosis.value,
//         risks: this.risks.value,
//         planOfManagement: this.planOfManagement.value,
//         prescriptions: this.prescriptions.value,
//         doctorNotes: this.doctorNotes.value,
//         visibleToPatient: this.visibleToPatient.value,
//         labTests: this.labTests.value,
//         scansImaging: this.scansImaging.value,
//         followUpDate: this.followUpDate.value,
//         createdAt: new Date()
//       };
      
//       // TODO: Replace with actual API call
//       // const response = await consultationApi.createConsultation(this.currentPatientId, newConsultation);
      
//       // Add to top of both lists
//       this.allConsultations.unshift(newConsultation);
//       this.consultations.unshift(newConsultation);
//       this.totalItems = this.consultations.length;
      
//       this.submitState.isLoading = false;
//       this.exitFormMode();
      
//       console.log("Consultation added successfully");
//       toast.success("Consultation added successfully");
//     } catch (error) {
//       this.submitState.isLoading = false;
//       this.submitState.isError = true;
//       this.submitState.error = error as Error;
//       console.error("Error adding consultation:", error);
//       toast.error("Failed to add consultation. Please try again.");
//       throw error;
//     }
//   }
  
//   private async updateConsultation() {
//     if (!this.editingConsultationId) {
//       console.error("No consultation selected for editing");
//       toast.error("No consultation selected for editing");
//       return;
//     }
    
//     // Validate form before submitting
//     const isValid = this.validateForm();
//     if (!isValid) {
//       return;
//     }
    
//     this.submitState.isLoading = true;
//     this.submitState.isError = false;
    
//     try {
//       const updatedConsultation: ConsultationRecord = {
//         id: this.editingConsultationId,
//         visitNumber: this.visitNumber.value,
//         visitType: this.visitType.value,
//         seenBy: this.seenBy.value,
//         chiefComplaints: this.chiefComplaints.value,
//         symptoms: this.symptoms.value,
//         diagnosis: this.diagnosis.value,
//         risks: this.risks.value,
//         planOfManagement: this.planOfManagement.value,
//         prescriptions: this.prescriptions.value,
//         doctorNotes: this.doctorNotes.value,
//         visibleToPatient: this.visibleToPatient.value,
//         labTests: this.labTests.value,
//         scansImaging: this.scansImaging.value,
//         followUpDate: this.followUpDate.value,
//         createdAt: new Date() // This should come from the original record in real scenario
//       };
      
//       // TODO: Replace with actual API call
//       // await consultationApi.updateConsultation(this.editingConsultationId, updatedConsultation);
      
//       // Update in both lists
//       const index = this.consultations.findIndex(c => c.id === this.editingConsultationId);
//       if (index !== -1) {
//         this.consultations[index] = updatedConsultation;
//       }
      
//       const allIndex = this.allConsultations.findIndex(c => c.id === this.editingConsultationId);
//       if (allIndex !== -1) {
//         this.allConsultations[allIndex] = updatedConsultation;
//       }
      
//       this.submitState.isLoading = false;
//       this.exitFormMode();
      
//       console.log("Consultation updated successfully");
//       toast.success("Consultation updated successfully");
//     } catch (error) {
//       this.submitState.isLoading = false;
//       this.submitState.isError = true;
//       this.submitState.error = error as Error;
//       console.error("Error updating consultation:", error);
//       toast.error("Failed to update consultation. Please try again.");
//       throw error;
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
  id: string;
  visitNumber: string;
  visitType: string;
  seenBy: string;
  chiefComplaints: string;
  symptoms: string;
  diagnosis: string;
  risks: string;
  planOfManagement: string;
  prescriptions: string;
  doctorNotes: string;
  visibleToPatient: boolean;
  labTests: string;
  scansImaging: string;
  followUpDate: Date | null;
  createdAt: Date;
}

type FormMode = "view" | "add" | "edit";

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
    this.setupReactions();
  }
  
  private setupReactions() {
    // Auto-uncheck "Visible to Patient" when Doctor Notes is cleared
    reaction(
      () => this.doctorNotes.value,
      (newValue: string) => {
        if (!newValue.trim() && this.visibleToPatient.value) {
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
    this.visitType = this.form.field<string>("visitType", "Online", {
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
          if (value && !this.doctorNotes.value.trim()) {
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
  }
  
  enterEditMode(consultationId: string) {
    const consultation = this.consultations.find(c => c.id === consultationId);
    if (!consultation) {
      console.error("Consultation not found:", consultationId);
      toast.error("Consultation not found");
      return;
    }
    
    this.mode = "edit";
    this.editingConsultationId = consultationId;
    this.populateForm(consultation);
  }
  
  exitFormMode() {
    this.mode = "view";
    this.editingConsultationId = null;
    this.resetForm();
  }
  
  // ============ FORM OPERATIONS ============
  
  private populateForm(consultation: ConsultationRecord) {
    this.visitNumber.set(consultation.visitNumber);
    this.visitType.set(consultation.visitType);
    this.seenBy.set(consultation.seenBy);
    this.chiefComplaints.set(consultation.chiefComplaints);
    this.symptoms.set(consultation.symptoms);
    this.diagnosis.set(consultation.diagnosis);
    this.risks.set(consultation.risks);
    this.planOfManagement.set(consultation.planOfManagement);
    this.prescriptions.set(consultation.prescriptions);
    this.doctorNotes.set(consultation.doctorNotes);
    this.visibleToPatient.set(consultation.visibleToPatient);
    this.labTests.set(consultation.labTests);
    this.scansImaging.set(consultation.scansImaging);
    this.followUpDate.set(consultation.followUpDate);
    this.form.captureInitialState();
  }
  
  resetForm() {
    this.visitNumber.set("");
    this.visitType.set("Online");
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
    // Capture the current state as the initial state to reset change tracking
    this.form.captureInitialState();
  }
  
  get hasUnsavedChanges(): boolean {
    return this.form.hasChanges;
  }
  
  // ============ CHECKBOX HELPER ============
  
  get isVisibleToPatientDisabled(): boolean {
    return !this.doctorNotes.value.trim();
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
        consultation.seenBy.toLowerCase().includes(lowerQuery)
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
      // TODO: Replace with actual API call
      // Mock data for development
      this.allConsultations = [
        {
          id: "1",
          visitNumber: "V-2024-001",
          visitType: "Online",
          seenBy: "Dr. Sarah Johnson",
          chiefComplaints: "Persistent headache and dizziness for 3 days",
          symptoms: "Severe headache, dizziness, nausea, sensitivity to light",
          diagnosis: "Migraine with aura, likely stress-induced",
          risks: "Potential for chronic migraine if not managed properly",
          planOfManagement: "Pain management, stress reduction techniques, lifestyle modifications",
          prescriptions: "Sumatriptan 50mg as needed, Paracetamol 500mg for mild pain",
          doctorNotes: "Patient reports increased work stress. Advised to maintain sleep schedule and hydration.",
          visibleToPatient: true,
          labTests: "Complete Blood Count (CBC), Blood pressure monitoring",
          scansImaging: "CT scan if symptoms persist beyond 2 weeks",
          followUpDate: new Date(2024, 11, 15),
          createdAt: new Date(2024, 10, 20)
        },
        {
          id: "2",
          visitNumber: "V-2024-002",
          visitType: "Online",
          seenBy: "Dr. Michael Chen",
          chiefComplaints: "Chest pain and shortness of breath",
          symptoms: "Intermittent chest pain, difficulty breathing during exertion",
          diagnosis: "Suspected angina, requires further cardiac evaluation",
          risks: "Risk of myocardial infarction if left untreated",
          planOfManagement: "Immediate ECG, stress test, lifestyle modifications, medication",
          prescriptions: "Aspirin 81mg daily, Nitroglycerin as needed",
          doctorNotes: "Patient has family history of heart disease. Urgent follow-up required.",
          visibleToPatient: true,
          labTests: "Cardiac enzymes, Lipid panel, ECG",
          scansImaging: "Echocardiogram, Stress test",
          followUpDate: new Date(2024, 11, 5),
          createdAt: new Date(2024, 10, 15)
        },
      ];
      this.consultations = [...this.allConsultations];
      this.totalItems = this.consultations.length;
      
      this.loadState.isLoaded = true;
      this.loadState.isLoading = false;
      toast.success("Consultations loaded successfully");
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
      const newConsultation: ConsultationRecord = {
        id: Date.now().toString(),
        visitNumber: this.visitNumber.value,
        visitType: this.visitType.value,
        seenBy: this.seenBy.value,
        chiefComplaints: this.chiefComplaints.value,
        symptoms: this.symptoms.value,
        diagnosis: this.diagnosis.value,
        risks: this.risks.value,
        planOfManagement: this.planOfManagement.value,
        prescriptions: this.prescriptions.value,
        doctorNotes: this.doctorNotes.value,
        visibleToPatient: this.visibleToPatient.value,
        labTests: this.labTests.value,
        scansImaging: this.scansImaging.value,
        followUpDate: this.followUpDate.value,
        createdAt: new Date()
      };
      
      // TODO: Replace with actual API call
      // const response = await consultationApi.createConsultation(this.currentPatientId, newConsultation);
      
      // Add to top of both lists
      this.allConsultations.unshift(newConsultation);
      this.consultations.unshift(newConsultation);
      this.totalItems = this.consultations.length;
      
      this.submitState.isLoading = false;
      
      console.log("Consultation added successfully");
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
      const updatedConsultation: ConsultationRecord = {
        id: this.editingConsultationId,
        visitNumber: this.visitNumber.value,
        visitType: this.visitType.value,
        seenBy: this.seenBy.value,
        chiefComplaints: this.chiefComplaints.value,
        symptoms: this.symptoms.value,
        diagnosis: this.diagnosis.value,
        risks: this.risks.value,
        planOfManagement: this.planOfManagement.value,
        prescriptions: this.prescriptions.value,
        doctorNotes: this.doctorNotes.value,
        visibleToPatient: this.visibleToPatient.value,
        labTests: this.labTests.value,
        scansImaging: this.scansImaging.value,
        followUpDate: this.followUpDate.value,
        createdAt: new Date() // This should come from the original record in real scenario
      };
      
      // TODO: Replace with actual API call
      // await consultationApi.updateConsultation(this.editingConsultationId, updatedConsultation);
      
      // Update in both lists
      const index = this.consultations.findIndex(c => c.id === this.editingConsultationId);
      if (index !== -1) {
        this.consultations[index] = updatedConsultation;
      }
      
      const allIndex = this.allConsultations.findIndex(c => c.id === this.editingConsultationId);
      if (allIndex !== -1) {
        this.allConsultations[allIndex] = updatedConsultation;
      }
      
      this.submitState.isLoading = false;
      
      console.log("Consultation updated successfully");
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