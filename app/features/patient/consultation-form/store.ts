import { makeAutoObservable } from "mobx";
import { toast } from "sonner";
import {
    fetchPatientConsultations,
    fetchPatientConsultationDetail,
} from "./services";
import type { ConsultationRecord } from "./model";

type ViewMode = "list" | "detail";

export class PatientConsultationStore {
    // Data
    consultations: ConsultationRecord[] = [];
    allConsultations: ConsultationRecord[] = [];
    selectedConsultation: ConsultationRecord | null = null;
    currentPatientId: number | null = null;
    
    // Search & Filter
    searchQuery: string = "";
    fromDate: string = "";
    toDate: string = "";
    
    // Pagination
    currentPage = 1;
    pageSize = 10;
    totalItems = 0;
    
    // UI State
    mode: ViewMode = "list";
    currentVisitId: number | null = null;
    
    // Load States
    loadState = {
        isInit: true,
        isLoading: false,
        isError: false,
        isLoaded: false,
        error: new Error("No error")
    };
    
    detailLoadState = {
        isLoading: false,
        isError: false,
        error: null as Error | null
    };
    
    constructor() {
        makeAutoObservable(this);
    }
    
    // ============ MODE MANAGEMENT ============
    
    get isListMode() {
        return this.mode === "list";
    }
    
    get isDetailMode() {
        return this.mode === "detail";
    }
    
    enterDetailMode(visitId: number) {
        this.mode = "detail";
        this.currentVisitId = visitId;
    }
    
    exitDetailMode() {
        this.mode = "list";
        this.currentVisitId = null;
        this.selectedConsultation = null;
    }
    
    // ============ LOAD CONSULTATIONS ============
    
    async loadConsultations(patientId: number): Promise<void> {
        this.currentPatientId = patientId;
        this.loadState.isLoading = true;
        this.loadState.isError = false;
        this.loadState.isInit = false;
        
        const result = await fetchPatientConsultations(patientId);
        
        if (result.isError()) {
            this.loadState.isError = true;
            this.loadState.isLoading = false;
            this.loadState.error = new Error(result.error.message);
            console.error("Error loading consultations:", result.error);
            toast.error("Failed to load consultation history");
            return;
        }
        
        if (!result.data) {
            this.loadState.isError = true;
            this.loadState.isLoading = false;
            this.loadState.error = new Error("No consultations data received");
            toast.error("Failed to load consultation history");
            return;
        }
        
        this.allConsultations = result.data;
        this.applyFilters();
        
        this.loadState.isLoaded = true;
        this.loadState.isLoading = false;
        console.log("Consultations loaded:", result.data.length, "records");
    }
    
    // ============ LOAD CONSULTATION DETAIL ============
    
    async loadConsultationDetail(patientId: number, visitId: number): Promise<void> {
        this.detailLoadState.isLoading = true;
        this.detailLoadState.isError = false;
        this.detailLoadState.error = null;
        
        const result = await fetchPatientConsultationDetail(patientId, visitId);
        
        if (result.isError()) {
            this.detailLoadState.isLoading = false;
            this.detailLoadState.isError = true;
            this.detailLoadState.error = new Error(result.error.message);
            console.error("Error loading consultation detail:", result.error);
            toast.error("Failed to load consultation details");
            return;
        }
        
        if (!result.data) {
            this.detailLoadState.isLoading = false;
            this.detailLoadState.isError = true;
            this.detailLoadState.error = new Error("No consultation data received");
            toast.error("Failed to load consultation details");
            return;
        }
        
        this.selectedConsultation = result.data;
        this.detailLoadState.isLoading = false;
        console.log("Consultation detail loaded:", result.data);
    }
    
    // ============ SEARCH & FILTER ============
    
    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.applyFilters();
    }
    
    setDateFilters(from: string, to: string) {
        this.fromDate = from;
        this.toDate = to;
        this.applyFilters();
    }
    
    private applyFilters() {
        let filtered = [...this.allConsultations];
        
        // Apply search filter
        if (this.searchQuery.trim()) {
            const lowerQuery = this.searchQuery.toLowerCase();
            filtered = filtered.filter(consultation =>
                consultation.doctorName?.toLowerCase().includes(lowerQuery) ||
                consultation.consultationMode.toLowerCase().includes(lowerQuery) ||
                consultation.diagnosis.toLowerCase().includes(lowerQuery) ||
                consultation.complaints.toLowerCase().includes(lowerQuery)
            );
        }
        
        // Apply date filter
        if (this.fromDate) {
            const fromTime = new Date(this.fromDate).getTime();
            filtered = filtered.filter(c => {
                const visitTime = new Date(c.visitDate).getTime();
                return visitTime >= fromTime;
            });
        }
        
        if (this.toDate) {
            const toTime = new Date(this.toDate).getTime();
            filtered = filtered.filter(c => {
                const visitTime = new Date(c.visitDate).getTime();
                return visitTime <= toTime;
            });
        }
        
        this.consultations = filtered;
        this.totalItems = filtered.length;
        this.currentPage = 1;
    }
    
    // ============ PAGINATION ============
    
    changePage(page: number) {
        this.currentPage = page;
    }
    
    changePageSize(size: number) {
        this.pageSize = size;
        this.currentPage = 1;
    }
    
    // ============ VIEW DETAIL ============
    
    async viewConsultation(patientId: number, visitId: number): Promise<void> {
        this.detailLoadState.isLoading = true;
        this.detailLoadState.isError = false;
        
        await this.loadConsultationDetail(patientId, visitId);
    }
    
    clearSelectedConsultation() {
        this.selectedConsultation = null;
        this.detailLoadState.isLoading = false;
        this.detailLoadState.isError = false;
        this.detailLoadState.error = null;
    }
}