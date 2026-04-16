import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";
import { fetchAllConsultations as fetchPatientConsultations } from "@/features/admin/patientmgmt/api/visithistoryapi/services";
import { getPregnancyByPatientId } from "@/features/admin/patientmgmt/currentpregnancy/service";
import { getObstetricHistory, getObstetricSummary } from "@/features/common/obs-history/api/services/services";
import { logger } from "@/core/utils/logger";
import { GynacService } from "@/features/admin/patientmgmt/api/services/gynac-services/services";

const PATIENT_SIDEBAR_EXPANDED_KEY = "is_patient_sidebar_expanded";

type PatientLayoutStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
}

export class PatientLayoutStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    isDrawerOpen: boolean = false;
    isSidebarCollapsed: boolean;

    // Visibility flags for menus
    hasGynaeVisits: boolean = false;
    hasAncVisits: boolean = false;
    hasVisitHistory: boolean = false;
    hasCurrentPregnancy: boolean = false;
    hasObsHistory: boolean = false;
    isLoadingVisits: boolean = false;

    constructor({ sessionStore, navigate }: PatientLayoutStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;

        const isExpanded = localStorage.getItem(PATIENT_SIDEBAR_EXPANDED_KEY);
        this.isSidebarCollapsed = isExpanded === "false";

        makeObservable(this, {
            isDrawerOpen: observable,
            isSidebarCollapsed: observable,
            hasGynaeVisits: observable,
            hasAncVisits: observable,
            hasVisitHistory: observable,
            hasCurrentPregnancy: observable,
            hasObsHistory: observable,
            isLoadingVisits: observable,
            openDrawer: action,
            closeDrawer: action,
            toggleSidebar: action,
            fetchVisitVisibility: action,
        });
    }

    get user(): CurrentPatientUser {
        return this.sessionStore.patientUser;
    }

    openDrawer() {
        this.isDrawerOpen = true;
    }

    closeDrawer() {
        this.isDrawerOpen = false;
    }

    toggleSidebar() {
        this.isSidebarCollapsed = !this.isSidebarCollapsed;
        localStorage.setItem(PATIENT_SIDEBAR_EXPANDED_KEY, String(!this.isSidebarCollapsed));
    }

    async fetchVisitVisibility() {
        if (!this.user?.userId) return;

        runInAction(() => {
            this.isLoadingVisits = true;
        });

        try {
            // Parallel fetch for different visit types to determine visibility
            // Gynae records use the specialized GynacService
            // All other visits and ANC profile use their respective services
            const [allRes, ancRes, gynaeRes, pregRes, obsHistoryRes, obsSummaryRes] = await Promise.all([
                fetchPatientConsultations(this.user.userId, "All"),
                fetchPatientConsultations(this.user.userId, "ANC"),
                GynacService.getVisitHistory(this.user.userId, "Gynae", { page: 0, size: 1 }),
                getPregnancyByPatientId(this.user.userId),
                getObstetricHistory(this.user.userId),
                getObstetricSummary(this.user.userId)
            ]);

            runInAction(() => {
                this.hasVisitHistory = !allRes.isError() && (allRes.data?.length ?? 0) > 0;
                this.hasAncVisits = !ancRes.isError() && (ancRes.data?.length ?? 0) > 0;
                this.hasGynaeVisits = !gynaeRes.isError() && (gynaeRes.getData()?.totalElements ?? 0) > 0;
                this.hasCurrentPregnancy = !pregRes.isError() && !!pregRes.data;

                // Obstetric history shows if either the summary (G/P system) exists or the history rows list has items
                const hasHistoryRows = !obsHistoryRes.isError() && (obsHistoryRes.data?.length ?? 0) > 0;
                const summaryData = obsSummaryRes.data;
                const hasSummary = !obsSummaryRes.isError() && !!summaryData && (
                    !!summaryData.obsSummaryId ||
                    summaryData.gravida !== null ||
                    summaryData.para !== null
                );
                this.hasObsHistory = hasHistoryRows || hasSummary;

                this.isLoadingVisits = false;
            });
        } catch (error) {
            logger.error('Failed to fetch visit visibility', error);
            runInAction(() => {
                this.isLoadingVisits = false;
            });
        }
    }
}
