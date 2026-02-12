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
import { generateConsultationPrintHTML } from "@/features/admin/patientmgmt/consultationform/print-utils";
import dayjs from "dayjs";

type ViewMode = "list" | "detail";

export class PatientConsultationStore {
    // Data
    consultations: ConsultationRecord[] = [];
    allConsultations: ConsultationRecord[] = [];
    visited = false;
    currentPatientId: string | null = null;
    selectedConsultation: ConsultationRecord | null = null;

    // Search & Filter
    searchQuery: string = "";
    fromDate: string = "";
    toDate: string = "";
    statusFilters: string[] = [];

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

    // Selection
    selectedItems: Set<number> = new Set();

    constructor() {
        makeAutoObservable(this, {
            loadState: observable.ref,
            detailLoadState: observable.ref
        });
    }

    // ============ SELECTION ============

    toggleItemSelection(id: number) {
        if (this.selectedItems.has(id)) {
            this.selectedItems.delete(id);
        } else {
            this.selectedItems.add(id);
        }
    }

    selectAllItems() {
        this.consultations.forEach(c => {
            if (c.visitId) this.selectedItems.add(c.visitId);
        });
    }

    clearSelection() {
        this.selectedItems.clear();
    }

    async printConsultation(visitId: number, patientName: string) {
        if (!this.currentPatientId) return;

        // Open window immediately to avoid pop-up blocker
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error("Pop-up blocked. Please enable pop-ups for this site.");
            return;
        }

        // Show loading state in the new window
        printWindow.document.write("<html><body style='font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;'><div>Preparing print view...</div></body></html>");

        const toastId = toast.loading("Preparing print...");
        try {
            const result = await fetchPatientConsultationDetail(this.currentPatientId, visitId);

            if (result.isError() || !result.data) {
                toast.dismiss(toastId);
                toast.error("Failed to load visit details");
                printWindow.close();
                return;
            }

            const validRecords = [result.data];

            const record = result.data;
            const patientDetails = {
                patientId: this.currentPatientId,
                name: patientName || record.name || "",
                age: record.age || 0,
                phone: record.phone || "",
                dob: "",
                bloodGroup: ""
            };

            const html = generateConsultationPrintHTML(
                validRecords as any,
                patientDetails as any,
                null, // obsSummary
                dayjs().format('DD/MM/YYYY HH:mm'),
                dayjs().format('DD MMMM YYYY'),
                patientName
            );

            toast.dismiss(toastId);

            printWindow.document.open();
            printWindow.document.write(html);
            printWindow.document.close();

            // Wait for styles/images to load
            setTimeout(() => {
                printWindow.print();
            }, 600);
        } catch (e) {
            toast.dismiss(toastId);
            toast.error("Print failed");
            printWindow.close();
            console.error(e);
        }
    }

    async printSelectedConsultations(patientName: string) {
        if (!this.currentPatientId || this.selectedItems.size === 0) return;

        // Open window immediately
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error("Pop-up blocked. Please enable pop-ups for this site.");
            return;
        }

        printWindow.document.write("<html><body style='font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;'><div>Preparing print view...</div></body></html>");

        const toastId = toast.loading("Preparing print...");
        try {
            const selectedIds = Array.from(this.selectedItems);
            const promises = selectedIds.map(id => fetchPatientConsultationDetail(this.currentPatientId!, id));
            const results = await Promise.all(promises);

            const validRecords = [];
            for (const res of results) {
                if (!res.isError() && res.data) {
                    validRecords.push(res.data);
                }
            }

            if (validRecords.length === 0) {
                toast.dismiss(toastId);
                toast.error("No data found for selected visits");
                printWindow.close();
                return;
            }

            const firstRecord = validRecords[0];
            const patientDetails = {
                patientId: this.currentPatientId,
                name: patientName || firstRecord.name || "",
                age: firstRecord.age || 0,
                phone: firstRecord.phone || "",
                dob: "",
                bloodGroup: ""
            };

            const html = generateConsultationPrintHTML(
                validRecords as any,
                patientDetails as any,
                null, // obsSummary
                dayjs().format('DD/MM/YYYY HH:mm'),
                dayjs().format('DD MMMM YYYY'),
                patientName
            );

            toast.dismiss(toastId);

            printWindow.document.open();
            printWindow.document.write(html);
            printWindow.document.close();

            setTimeout(() => {
                printWindow.print();
            }, 600);
        } catch (e) {
            toast.dismiss(toastId);
            toast.error("Print failed");
            printWindow.close();
            console.error(e);
        }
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

    // ============ LOAD CONSULTATIONS ============

    async loadConsultations(patientId?: string, visitType: string = "All"): Promise<void> {
        if (patientId) {
            this.currentPatientId = patientId;
        } else if (!this.currentPatientId) {
            logger.error("No patient ID available for loading consultations");
            return;
        }

        runInAction(() => {
            this.loadState = DataState.loading();
        });

        const result = await fetchPatientConsultations(this.currentPatientId!, visitType);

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

    async loadConsultationDetail(patientId: string, visitId: number): Promise<void> {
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

    setStatusFilters(filters: string[]) {
        this.statusFilters = filters;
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

    async viewConsultation(patientId: string, visitId: number): Promise<void> {
        // We don't need to set loading here as loadConsultationDetail handles it
        // But we might want to reset error state or something
        await this.loadConsultationDetail(patientId, visitId);
    }

    clearSelectedConsultation() {
        this.selectedConsultation = null;
        this.detailLoadState = DataState.init();
    }
}