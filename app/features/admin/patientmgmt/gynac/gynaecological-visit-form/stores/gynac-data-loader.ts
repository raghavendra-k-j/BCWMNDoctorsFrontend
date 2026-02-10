import { action, computed, observable, runInAction } from "mobx";
import type { GynacAddStore } from "./gynac-add-store";
import { DataState } from "@/ui/utils/data-state";
import { GynacService } from "../../api/services/services";
import type { VisitItem } from "../../store";
import dayjs from "dayjs";
import { logger } from "@/core/utils/logger";
export class GynacDataLoader {
    constructor(private store: GynacAddStore) { }
    async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
        this.store.currentPatientId = patientId;
        // Load static data
        this.store.loadBranchOptions();

        await this.store.appointmentDetailsStore.loadAppointmentDetails(patientId);

        // Fetch active diagnoses for review (Always fetch for the patient)
        await this.loadActiveDiagnoses(patientId);

        // Fetch visit number only in Add mode
        if (!isEditMode && !this.store.editData) {
            const result = await GynacService.getVisitNumber(patientId.toString());
            if (result.isData()) {
                runInAction(() => {
                    const num = result.getData();
                    this.store.formStore.visitNumber.set(num.toString());
                    this.store.currentVisitId = num;

                    // Load Previous Visit Data (currentVisitId - 1)
                    this.loadPreviousVisitData(patientId, num);

                    // Load Menarche and Height data for auto-fill
                    this.loadMenarcheHeight(patientId, num);
                });
            }
        }
    }

    async loadActiveDiagnoses(patientId: string) {
        try {
            const result = await GynacService.getActiveDiagnosis(patientId);
            if (result.isData()) {
                runInAction(() => {
                    // Populating Active Diagnosis Map
                    this.store.diagnosisStore.activeDiagnoses = result.getData().map((item: any) => {
                        const diagnosisInitialStatus = item.diagnosisInitialStatus as 'CLINICAL' | 'CONFIRMED' | undefined;
                        const rowId = `api-${item.visitDiagnosisId}`;

                        // Store the visitDiagnosisId in the map
                        if (item.visitDiagnosisId) {
                            this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, item.visitDiagnosisId);
                        }

                        return {
                            id: rowId,
                            visitDiagnosisId: item.visitDiagnosisId,
                            diagnosis: item.diagnosisName || item.icdCode || " ",
                            diagnosisName: item.diagnosisName || item.icdCode || "",
                            icd: item.icdCode || "",
                            status: diagnosisInitialStatus || "CLINICAL",
                            plan: item.diagnosisTreatment || "",
                            notes: item.notes || "",
                            // Fields for actions (ReviewActiveDiagnosisActions)
                            action: "", // Default
                            newStatus: diagnosisInitialStatus || "CLINICAL",
                            newPlan: undefined,
                            newNotes: undefined,
                            visitNumber: item.visitId
                        };
                    });
                });
            }
        } catch (error) {
            console.error("Failed to load active diagnoses:", error);
        }
    }

    async loadVisitData(patientId: string, visitId: string) {
        runInAction(() => {
            this.store.initDataLoadState = DataState.loading();
        });

        const response = await GynacService.getVisitDetails(patientId, visitId);

        if (response.isError()) {
            runInAction(() => {
                this.store.initDataLoadState = DataState.error(response.getError());
            });
            return;
        }

        const data = response.getData();

        runInAction(() => {
            // Visit Details
            if (data.visitHeaderEntity) {
                this.store.visitHeaderId = data.visitHeaderEntity.visitHeaderId || 0; // Store for update
                this.store.formStore.visitType.set(data.visitHeaderEntity.visitType || "");
                this.store.formStore.visitNumber.set(data.visitHeaderEntity.visitId?.toString() || "");
                this.store.currentVisitId = data.visitHeaderEntity.visitId || 0;
                this.store.formStore.visitDate.set(data.visitHeaderEntity.visitDate ? new Date(data.visitHeaderEntity.visitDate) : null);
                this.store.formStore.visitTime.set(data.visitHeaderEntity.visitTime || "");
                // Default to logged-in user if seenBy is empty, falling back to empty string
                const fallbackSeenBy = this.store.sessionStore.isLoggedIn ? this.store.sessionStore.currentUser.fullName : "";
                this.store.formStore.seenBy.set(data.visitHeaderEntity.seenBy?.toString() || "");
                this.store.formStore.consultationMode.set(data.visitHeaderEntity.consultationMode || null);
                this.store.formStore.visitCategory.set(data.visitHeaderEntity.visitCategory || "");
                this.store.advice.set(data.visitHeaderEntity.advice || "");
                this.store.formStore.doctorName.set(data.visitHeaderEntity.doctorName || "");
                this.store.formStore.doctorPrivateNotes.set(data.visitHeaderEntity.doctorPrivateNotes || "");
                this.store.nextVisitMode.set(data.visitHeaderEntity.followUpMode || "");
                this.store.instructionsForNextVisit.set(data.visitHeaderEntity.followUpInstruction || "");
                this.store.formStore.branch.set(data.visitHeaderEntity.branchId || null);
                this.store.formStore.branchName.set(data.visitHeaderEntity.branchName || "");

                if (data.visitHeaderEntity.followUpDate) {
                    this.store.followUpOption.set("specificDate");
                    this.store.followUpDate.set(new Date(data.visitHeaderEntity.followUpDate));
                } else {
                    this.store.followUpOption.set("none");
                }
            }

            // Gynaecology Entity
            if (data.gynaecologyEntity) {
                this.store.gyneVisitId = data.gynaecologyEntity.gyneVisitId || 0; // Store for update
                const gyn = data.gynaecologyEntity;
                this.store.formStore.menstrualStatus.set(gyn.menstrualStatus || null);
                this.store.formStore.menopauseAttainedYear.set(gyn.menopauseAttainedYear || "");
                this.store.formStore.lmp.set(gyn.lmp ? dayjs(gyn.lmp, "YYYY-DD-MM").format("DD-MM-YYYY") : "");
                // this.store.formStore.lmp.set(gyn.lmp ? dayjs(gyn.lmp).format("DD-MM-YYYY") : "");

                this.store.formStore.para.set(gyn.para?.toString() || "");
                this.store.formStore.contraception.set(gyn.contraception || null);

                this.store.formStore.menstrualPattern.set(gyn.menstrualPattern || null);
                this.store.formStore.menarcheAge.set(gyn.menarche?.toString() || "");
                this.store.formStore.flow.set(gyn.flow || null);
                this.store.formStore.cycleLength.set(gyn.cycleLength?.toString() || "");
                this.store.formStore.bleedingDuration.set(gyn.bleedingDuration?.toString() || "");
                this.store.formStore.painWithPeriods.set(gyn.painWithPeriods || null);
                // painDuration
                if (gyn.painDuration) {
                    const days = [];
                    for (let i = 1; i <= gyn.painDuration; i++) days.push(i.toString());
                    this.store.formStore.durationOfPain.set(days);
                }

                this.store.formStore.interMenstrualBleeding.set(gyn.interMenstrualSpotting ? "yes" : "no");
                this.store.formStore.postCoitalBleeding.set(gyn.postcoitalBleeding ? "yes" : "no");

                this.store.formStore.micturition.set(gyn.micturition || null);
                this.store.formStore.micturitionComments.set(gyn.micturitionComments || "");
                this.store.formStore.bowels.set(gyn.bowels || null);
                this.store.formStore.bowelsComments.set(gyn.bowelsComments || "");
                this.store.formStore.complaints.set(gyn.presentComplaints || "");
                this.store.formStore.recentWeightChange.set(gyn.weightChanges || null);
                this.store.formStore.recentWeightChangeComments.set(gyn.weightChangeComments || "");

                this.store.formStore.cervicalScreeningDone.set(gyn.cervicalScreeningDone || null);
                this.store.formStore.cervicalScreeningType.set(gyn.cervicalScreeningType || null);
                this.store.formStore.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate ? new Date(gyn.cervicalScreeningDate) : null);
                this.store.formStore.cervicalScreeningResult.set(gyn.cervicalScreeningResult || null);
            }

            // Examination Entity
            if (data.examinationEntity) {
                this.store.visitExaminationId = data.examinationEntity.visitExaminationId || 0; // Store for update
                const exam = data.examinationEntity;
                this.store.formStore.height.set(exam.examHeight?.toString() || "");
                this.store.formStore.weight.set(exam.examWeight?.toString() || "");
                this.store.formStore.bmi.set(exam.examBmi?.toString() || "");
                this.store.formStore.pulse.set(exam.examPulse?.toString() || "");
                this.store.formStore.bpSystolic.set(exam.examBpSystolic?.toString() || "");
                this.store.formStore.bpDiastolic.set(exam.examBpDiastolic?.toString() || "");
                this.store.formStore.pallor.set(exam.pallor || "");
                this.store.formStore.goiter.set(exam.thyroid || "");
                this.store.formStore.cvs.set(exam.cvs || "");
                this.store.formStore.breasts.set(exam.breats || "");
                this.store.formStore.rs.set(exam.respiratorySystem || "");
                this.store.formStore.pa.set(exam.perAbdomen || "");
                this.store.formStore.veVV.set(exam.vaginaVulva || "");
                this.store.formStore.cervix.set(exam.cervix || "");
                this.store.formStore.uterus.set(exam.uterus || "");
                this.store.formStore.adnexa.set(exam.adnexa || "");
            }

            // Diagnosis
            this.store.diagnosisStore.diagnosisEntityIds.clear();
            this.store.diagnosisStore.diagnosisFollowupIds.clear();
            this.store.diagnosisStore.activeDiagnosisVisitIds.clear(); // Clear old ID map

            if (data.diagnosisEntityList) {
                // Map API response to UI rows
                this.store.diagnosisStore.diagnosisRows = data.diagnosisEntityList.map((d, index) => {
                    const rowId = `curr-${index + 1}`;
                    return {
                        id: rowId,
                        visitDiagnosisId: d.visitDiagnosisId,
                        diagnosis: d.diagnosisName || d.icdCode || "", // Using diagnosisName if available
                        diagnosisName: d.diagnosisName || d.icdCode || "",
                        icd: d.icdCode || "",
                        status: (d.diagnosisInitialStatus as "CLINICAL" | "CONFIRMED") || "CLINICAL",
                        plan: d.diagnosisTreatment || "",
                        notes: d.notes || "",
                        action: d.diagnosisFinalStatus === 'RESOLVED' ? 'Resolved' : 'Maintain Active'
                    };
                });
            }

            // Active Diagnosis (Follow Ups)
            if (data.diagnosisFollowupEntityList) {
                this.store.diagnosisStore.activeDiagnoses = data.diagnosisFollowupEntityList.map((d, index) => {
                    const rowId = `active-${index + 1}`;
                    // Store both visitDiagnosisId (link to original) and diagnosisFollowupId (for this visit update)
                    if (d.diagnosisFollowupId) {
                        this.store.diagnosisStore.diagnosisFollowupIds.set(rowId, d.diagnosisFollowupId);
                    }
                    if (d.visitDiagnosisId) {
                        this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, d.visitDiagnosisId);
                    }

                    const initialOrigin = d.initialOrigin as 'CLINICAL' | 'CONFIRMED' | undefined;

                    return {
                        id: rowId,
                        visitDiagnosisId: d.visitDiagnosisId,
                        diagnosis: (d as any).diagnosisName || "", // diagnosisName from API or fallback
                        diagnosisName: (d as any).diagnosisName || "",
                        icd: "",
                        status: "CLINICAL",
                        plan: d.treatment || "",
                        notes: d.notes || "",
                        visitDate: new Date(), // Placeholder
                        action: d.diagnosisStatus || undefined,
                        newStatus: initialOrigin || "CLINICAL",
                        newPlan: undefined,
                        newNotes: undefined
                    };
                });
                // Populate previous diagnoses as mock if needed, or clear if API manages all history
            }

            // Prescription
            // this.store.prescriptionIds.clear(); // Clear map, though unused for payload now
            // Cannot access private property prescriptionIds, but it seems unused in payload so okay to skip or expose if needed
            if (data.prescriptionDetailsEntities) {
                const meds = data.prescriptionDetailsEntities.map((p, index) => {
                    // Explicitly map presscriptionId (response) to id (store/request)
                    const pId = p.presscriptionId ?? 0;
                    // if (pId) {
                    //     this.store.prescriptionIds.set(index, pId);
                    // }
                    return {
                        id: pId,
                        medName: p.medName || "",
                        dose: p.dose || "",
                        frequency: p.frequency || "",
                        duration: p.duration || "",
                        instructions: p.instructions || "",
                        medIntakeTiming: p.medIntakeTiming || ""
                    };
                });
                this.store.prescriptionStore.loadPrescriptions(meds);
            }

            // Investigations
            this.store.investigationIds.clear();
            if (data.investigationHistoryEntity) {
                const tests = data.investigationHistoryEntity.map((inv, index) => {
                    if (inv.investigationId) {
                        this.store.investigationIds.set(index, inv.investigationId);
                    }
                    return {
                        test: inv.test || "",
                        scans: inv.scans || ""
                    };
                });

                // Split tests and scans if needed or just populate raw
                // The current store seems to have separate arrays/logic, adapting to match API
                // For now, assuming straightforward mapping
                // Logic to populate investigation store would go here
                if (tests.length > 0) {
                    this.store.labTest.set(tests[0].test || "");
                    this.store.scans.set(tests[0].scans || "");
                }
            }

            this.store.initDataLoadState = DataState.data(undefined);
            this.store.markAsSaved(); // Replaces saveInitialFormState which is private
            this.store.editData = { id: parseInt(visitId) } as VisitItem;

            // Load Previous Visit Data (currentVisitId - 1)
            this.loadPreviousVisitData(patientId, this.store.editData.id);

            // Load linked appointment from visit header if exists
            const linkedApptId = data.visitHeaderEntity?.appointmentId;
            if (linkedApptId) {
                this.loadLinkedAppointmentDetails(linkedApptId.toString());
            }
        });
    }

    /**
     * Load linked appointment details for edit mode
     * Uses the activeMeetingStore to get full appointment details if available
     */
    async loadLinkedAppointmentDetails(apptId: string): Promise<void> {
        try {
            runInAction(() => {
                this.store.linkedApptLoadState = DataState.loading();
            });

            // Wait for active meeting store data if not yet loaded
            if (this.store.activeMeetingStore.dataState.isPending) {
                await this.store.activeMeetingStore.loadActiveMeeting();
            }

            // Check if the active meeting matches our linked appointment
            const activeMeetingAppt = this.store.activeMeetingStore.optApptDetails;
            if (activeMeetingAppt && activeMeetingAppt.apptId === apptId) {
                runInAction(() => {
                    // fromVisit: true means this appointment was already saved with the visit
                    this.store.setLinkedAppointment(activeMeetingAppt, true);
                });
                logger.debug("Loaded linked appointment from active meeting", apptId);
                return;
            }

            // If not found in active meeting, just mark as loaded but without details
            // The visit is already linked (saved to DB), we just can't show rich details
            logger.debug("Linked appointment not found in active meeting, apptId:", apptId);
            runInAction(() => {
                this.store.linkedApptLoadState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Failed to load linked appointment details", error);
            runInAction(() => {
                this.store.linkedApptLoadState = DataState.data(undefined);
            });
        }
    }

    async loadPreviousVisitData(patientId: string, currentVisitId: number) {
        if (currentVisitId <= 1) {
            runInAction(() => {
                this.store.previousVisitData = null;
            });
            return;
        }

        const prevId = currentVisitId - 1;
        const result = await GynacService.getVisitDetails(patientId, prevId.toString());

        runInAction(() => {
            if (result.isData()) {
                this.store.previousVisitData = result.getData();

                // Populate Active Diagnoses for Review in Add Mode
                // If we are adding a new visit, the "active" list comes from:
                // 1. Previous active diagnoses (diagnosisFollowupEntityList)
                // 2. Newly created diagnoses in the previous visit (diagnosisEntityList)
                if (!this.store.editData && this.store.diagnosisStore.activeDiagnoses.length === 0) {
                    const prevFollowUps = this.store.previousVisitData.diagnosisFollowupEntityList || [];
                    const prevNewDiagnoses = this.store.previousVisitData.diagnosisEntityList || [];

                    const mappedFollowUps = prevFollowUps.map((d: any, index: number) => {
                        const initialOrigin = d.initialOrigin as 'CLINICAL' | 'CONFIRMED' | undefined;
                        const diagnosisStatus = d.diagnosisStatus as 'CLINICAL' | 'CONFIRMED' | undefined;

                        return {
                            id: `active-prev-${index + 1}`,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagnosis: d.diagnosis || d.diagnosisName || "",
                            icd: d.icdCode || "",
                            status: diagnosisStatus || "CLINICAL",
                            plan: d.treatment || "",
                            notes: d.notes || "",
                            newPlan: "",
                            newNotes: "",
                            newStatus: initialOrigin || diagnosisStatus || "CLINICAL",
                            visitDate: d.visitDate ? new Date(d.visitDate) : new Date(),
                            action: undefined
                        };
                    });

                    const mappedNewDiagnoses = prevNewDiagnoses.map((d: any, index: number) => {
                        const diagnosisInitialStatus = d.diagnosisInitialStatus as 'CLINICAL' | 'CONFIRMED' | undefined;

                        return {
                            id: `active-new-${index + 1}`,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagnosis: d.diagnosisName || d.icdCode || "", // API often returns name in icdCode field based on previous observation, or use d.diagnosis if available
                            diagnosisName: d.diagnosisName || d.icdCode || "",
                            icd: d.icdCode || "",
                            status: diagnosisInitialStatus || "CLINICAL",
                            plan: d.diagnosisTreatment || "",
                            notes: d.notes || "",
                            newPlan: "",
                            newNotes: "",
                            newStatus: diagnosisInitialStatus || "CLINICAL",
                            visitDate: this.store.previousVisitData.visitHeaderEntity?.visitDate ? new Date(this.store.previousVisitData.visitHeaderEntity.visitDate) : new Date(),
                            action: undefined
                        };
                    });

                    this.store.diagnosisStore.activeDiagnoses = [...mappedFollowUps, ...mappedNewDiagnoses];
                }

            } else {
                this.store.previousVisitData = null;
            }
        });
    }

    /**
     * Load menarche and height data for the current visit
     * This fetches historical menarche age and height data from backend
     */
    async loadMenarcheHeight(patientId: string, visitId: number | string) {
        try {
            // Validate inputs
            if (!patientId || !visitId) {
                logger.warn("Cannot load menarche and height data: missing patientId or visitId", { patientId, visitId });
                return;
            }

            logger.debug("Loading menarche and height data", { patientId, visitId });
            const result = await GynacService.getMenarcheHeight(patientId, visitId);

            if (result.isData()) {
                const data = result.getData();
                logger.debug("Menarche and height data received:", data);

                runInAction(() => {
                    // Populate menarche age if available
                    if (data.menarche !== null && data.menarche !== undefined) {
                        this.store.formStore.menarcheAge.set(data.menarche.toString());
                        logger.debug("Loaded menarche age:", data.menarche);
                    }

                    // Populate height if available
                    if (data.height !== null && data.height !== undefined) {
                        this.store.formStore.height.set(data.height.toString());
                        logger.debug("Loaded height:", data.height);
                    }
                });
            } else {
                const error = result.getError();
                logger.warn("Failed to load menarche and height data", error);
            }
        } catch (error) {
            logger.error("Error loading menarche and height data:", error);
        }
    }
}
