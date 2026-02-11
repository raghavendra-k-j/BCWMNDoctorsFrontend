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
import { generateVisitPrintHTML } from "@/features/admin/patientmgmt/gynac/print/multipleprint";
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

        const toastId = toast.loading("Preparing print...");
        try {
            const result = await fetchPatientConsultationDetail(this.currentPatientId, visitId);

            if (result.isError() || !result.data) {
                toast.dismiss(toastId);
                toast.error("Failed to load visit details");
                return;
            }

            const validRecords = [result.data];

            const mappedVisits = validRecords.map(record => ({
                visitHeaderEntity: {
                    visitId: record.visitId,
                    visitDate: record.visitDate,
                    doctorName: record.doctorName,
                    consultationMode: record.visitCategory,
                    advice: record.planOfManagement,
                    followUpDate: record.followUpDate,
                    followUpInstruction: "",
                    seenBy: record.doctorName
                },
                gynaecologyEntity: {
                    presentComplaints: record.complaints
                },
                prescriptionDetailsEntities: record.prescriptions,
                investigationHistoryEntity: record.investigations?.map((i: any) => ({
                    test: i.testName || i.test,
                    scans: i.scanName || i.scans
                })) || []
            }));

            const patientDetails = {
                name: patientName,
                age: "",
                dob: "",
                bloodGroup: ""
            };

            const html = generateVisitPrintHTML(
                mappedVisits as any,
                patientDetails as any,
                dayjs().format('DD/MM/YYYY HH:mm'),
                dayjs().format('DD MMMM YYYY'),
                patientName,
                "/logo.png"
            );

            toast.dismiss(toastId);
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(html);
                printWindow.document.close();
                setTimeout(() => {
                    printWindow.print();
                }, 500);
            }
        } catch (e) {
            toast.dismiss(toastId);
            toast.error("Print failed");
            console.error(e);
        }
    }

    async printSelectedConsultations(patientName: string) {
        if (!this.currentPatientId || this.selectedItems.size === 0) return;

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
                return;
            }

            const mappedVisits = validRecords.map(record => ({
                visitHeaderEntity: {
                    visitId: record.visitId,
                    visitDate: record.visitDate,
                    doctorName: record.doctorName,
                    consultationMode: record.visitCategory,
                    advice: record.planOfManagement,
                    followUpDate: record.followUpDate,
                    followUpInstruction: "",
                    seenBy: record.doctorName
                },
                gynaecologyEntity: {
                    presentComplaints: record.complaints
                },
                prescriptionDetailsEntities: record.prescriptions,
                investigationHistoryEntity: record.investigations?.map((i: any) => ({
                    test: i.testName || i.test,
                    scans: i.scanName || i.scans
                })) || []
            }));

            const patientDetails = {
                name: patientName,
                age: "",
                dob: "",
                bloodGroup: ""
            };

            const html = generateVisitPrintHTML(
                mappedVisits as any,
                patientDetails as any,
                dayjs().format('DD/MM/YYYY HH:mm'),
                dayjs().format('DD MMMM YYYY'),
                patientName, // user printing is patient
                "/logo.png"
            );

            toast.dismiss(toastId);

            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(html);
                printWindow.document.close();
                setTimeout(() => {
                    printWindow.print();
                }, 500);
            }
        } catch (e) {
            toast.dismiss(toastId);
            toast.error("Print failed");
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

    async loadConsultations(patientId?: string): Promise<void> {
        if (patientId) {
            this.currentPatientId = patientId;
        } else if (!this.currentPatientId) {
            logger.error("No patient ID available for loading consultations");
            return;
        }

        runInAction(() => {
            this.loadState = DataState.loading();
        });

        const result = await fetchPatientConsultations(this.currentPatientId!);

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