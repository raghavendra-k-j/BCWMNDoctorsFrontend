import { makeAutoObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import {
    fetchPatientConsultations,
    fetchPatientConsultationDetail,
} from "./services";
import type { ConsultationRecord } from "./model";
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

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
    loadState: DataState<void> = DataState.init();
    detailLoadState: DataState<void> = DataState.init();
    
    constructor() {
        makeAutoObservable(this, {
            loadState: observable.ref,
            detailLoadState: observable.ref
        });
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
        runInAction(() => {
            this.loadState = DataState.loading();
        });
        
        const result = await fetchPatientConsultations(patientId);
        
        if (result.isError()) {
            const appError = toAppError(result.error);
            logger.error("Error loading consultations:", appError);
            toast.error(appError.message);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
            return;
        }
        
        if (!result.data) {
            const appError = toAppError(new Error("No consultations data received"));
            logger.error("No consultations data received");
            toast.error(appError.message);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
            return;
        }
        
        runInAction(() => {
            this.allConsultations = result.data!;
            this.applyFilters();
            this.loadState = DataState.data(undefined);
        });
        logger.info("Consultations loaded:", result.data.length, "records");
    }
    
    // ============ LOAD CONSULTATION DETAIL ============
    
    async loadConsultationDetail(patientId: number, visitId: number): Promise<void> {
        runInAction(() => {
            this.detailLoadState = DataState.loading();
        });
        
        const result = await fetchPatientConsultationDetail(patientId, visitId);
        
        if (result.isError()) {
            const appError = toAppError(result.error);
            logger.error("Error loading consultation detail:", appError);
            toast.error(appError.message);
            runInAction(() => {
                this.detailLoadState = DataState.error(appError);
            });
            return;
        }
        
        if (!result.data) {
            const appError = toAppError(new Error("No consultation data received"));
            logger.error("No consultation data received");
            toast.error(appError.message);
            runInAction(() => {
                this.detailLoadState = DataState.error(appError);
            });
            return;
        }
        
        runInAction(() => {
            this.selectedConsultation = result.data!;
            this.detailLoadState = DataState.data(undefined);
        });
        logger.info("Consultation detail loaded:", result.data);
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
                consultation.visitCategory.toLowerCase().includes(lowerQuery) ||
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
        // We don't need to set loading here as loadConsultationDetail handles it
        // But we might want to reset error state or something
        await this.loadConsultationDetail(patientId, visitId);
    }
    
    clearSelectedConsultation() {
        this.selectedConsultation = null;
        this.detailLoadState = DataState.init();
    }
}