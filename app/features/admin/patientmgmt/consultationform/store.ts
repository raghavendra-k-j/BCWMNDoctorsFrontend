import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable } from "mobx";
import type { SessionStore } from "@/features/session/store";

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
  allConsultations: ConsultationRecord[] = []; // Store unfiltered data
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
    isInit: false,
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
  
  constructor(sessionStore: SessionStore) {
    this.sessionStore = sessionStore;
    makeAutoObservable(this);
    this.initFields();
  }
  
  private initFields() {
    this.visitNumber = this.form.field<string>("visitNumber", "");
    this.visitType = this.form.field<string>("visitType", "Online");
    this.seenBy = this.form.field<string>("seenBy", "");
    this.chiefComplaints = this.form.field<string>("chiefComplaints", "");
    this.symptoms = this.form.field<string>("symptoms", "");
    this.diagnosis = this.form.field<string>("diagnosis", "");
    this.risks = this.form.field<string>("risks", "");
    this.planOfManagement = this.form.field<string>("planOfManagement", "");
    this.prescriptions = this.form.field<string>("prescriptions", "");
    this.doctorNotes = this.form.field<string>("doctorNotes", "");
    this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false);
    this.labTests = this.form.field<string>("labTests", "");
    this.scansImaging = this.form.field<string>("scansImaging", "");
    this.followUpDate = this.form.field<Date | null>("followUpDate", null);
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
    this.form.reset(); // Reset change tracking after loading
  }
  
  resetForm() {
    this.visitNumber.set("");
    this.visitType.set("Online");
    this.seenBy.set(this.sessionStore.adminUser.fullName); // Prefill with logged-in user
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
    this.form.reset();
  }
  
  get hasUnsavedChanges(): boolean {
    return this.form.hasChanges;
  }
  
  // ============ SEARCH & FILTER ============
  
  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.filterConsultations();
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
    this.currentPage = 1; // Reset to first page after search
  }
  
  // ============ DATA OPERATIONS ============
  
  async loadConsultations(patientId: number) {
    this.currentPatientId = patientId;
    this.loadState.isLoading = true;
    this.loadState.isError = false;
    this.loadState.isInit = true;
    
    try {
      // TODO: Replace with actual API call
      // const response = await consultationApi.getConsultations(patientId, this.currentPage, this.pageSize);
      // this.allConsultations = response.data;
      // this.totalItems = response.totalElements;
      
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
    } catch (error) {
      this.loadState.isError = true;
      this.loadState.isLoading = false;
      this.loadState.error = error as Error;
      console.error("Error loading consultations:", error);
    }
  }
  
  async saveConsultation() {
    if (this.isAddMode) {
      return this.addConsultation();
    } else if (this.isEditMode) {
      return this.updateConsultation();
    }
  }
  
  private async addConsultation() {
    if (!this.visitNumber.value || !this.seenBy.value) {
      console.error("Required fields missing");
      return;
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
      this.exitFormMode();
      
      console.log("Consultation added successfully");
    } catch (error) {
      this.submitState.isLoading = false;
      this.submitState.isError = true;
      this.submitState.error = error as Error;
      console.error("Error adding consultation:", error);
      throw error;
    }
  }
  
  private async updateConsultation() {
    if (!this.editingConsultationId) {
      console.error("No consultation selected for editing");
      return;
    }
    
    if (!this.visitNumber.value || !this.seenBy.value) {
      console.error("Required fields missing");
      return;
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
      this.exitFormMode();
      
      console.log("Consultation updated successfully");
    } catch (error) {
      this.submitState.isLoading = false;
      this.submitState.isError = true;
      this.submitState.error = error as Error;
      console.error("Error updating consultation:", error);
      throw error;
    }
  }
  //filter
  statusFilters: string[] = [];
fromDate: string = "";
toDate: string = "";

setStatusFilters(values: string[]) { this.statusFilters = values }
setDateFilters(from: string, to: string) {
    this.fromDate = from;
    this.toDate = to;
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