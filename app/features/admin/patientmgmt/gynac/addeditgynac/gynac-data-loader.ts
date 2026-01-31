import { action, computed, observable, runInAction } from "mobx";
import type { GynacAddStore } from "./store";
import { DataState } from "@/ui/utils/data-state";
import { GynacService } from "../api/services";
import type { VisitItem } from "../store";
import dayjs from "dayjs";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import type { PrescriptionData } from "../presciption/prescription-store";

export class GynacDataLoader {
    constructor(private store: GynacAddStore) { }

    async loadBranchOptions() {
        try {
            const result = await getBranchOptions();
            if (result.isData()) {
                runInAction(() => {
                    this.store.branchOptions = result.getData();
                });
            }
        } catch (error) {
            console.error("Failed to load branch options:", error);
        }
    }

    async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
        this.store.currentPatientId = patientId;
        // Load static data
        this.loadBranchOptions();

        await this.store.appointmentDetailsStore.loadAppointmentDetails(patientId);

        // Fetch active diagnoses for review (Always fetch for the patient)
        await this.loadActiveDiagnoses(patientId);

        // Fetch visit number only in Add mode
        if (!isEditMode && !this.store.editData) {
            const result = await GynacService.getVisitNumber(patientId.toString());
            if (result.isData()) {
                runInAction(() => {
                    const num = result.getData();
                    this.store.visitNumber.value = num.toString();
                    this.store.currentVisitId = num;

                    // Load Previous Visit Data (currentVisitId - 1)
                    this.loadPreviousVisitData(patientId, num);
                });
            }
        }
    }

    async loadActiveDiagnoses(patientId: string) {
        try {
            const result = await GynacService.getActiveDiagnosis(patientId);
            if (result.isData()) {
                runInAction(() => {
                    this.store.activeDiagnoses = result.getData().map((item: any) => ({
                        id: `api-${item.visitDiagnosisId}`,
                        diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                        diagnosisName: item.diagnosisName || "",
                        icd: item.icdCode || "",
                        status: item.diagnosisInitialStatus || "CLINICAL",
                        plan: item.diagnosisTreatment || "",
                        notes: item.notes || "",
                        // Fields for actions (ReviewActiveDiagnosisActions)
                        action: "", // Default
                        newStatus: undefined,
                        newPlan: undefined,
                        newNotes: undefined,
                        visitNumber: item.visitId
                    }));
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
                this.store.visitType.set(data.visitHeaderEntity.visitType || "");
                this.store.visitNumber.set(data.visitHeaderEntity.visitId?.toString() || "");
                this.store.currentVisitId = data.visitHeaderEntity.visitId || 0;
                this.store.visitDate.set(data.visitHeaderEntity.visitDate ? new Date(data.visitHeaderEntity.visitDate) : null);
                this.store.visitTime.set(data.visitHeaderEntity.visitTime || "");
                // Default to logged-in user if seenBy is empty, falling back to empty string
                const fallbackSeenBy = this.store.sessionStore.isLoggedIn ? this.store.sessionStore.currentUser.fullName : "";
                this.store.seenBy.set(data.visitHeaderEntity.doctorName || data.visitHeaderEntity.seenBy?.toString() || fallbackSeenBy);
                this.store.consultationMode.set(data.visitHeaderEntity.consultationMode || null);
                this.store.visitCategory.set(data.visitHeaderEntity.visitCategory || "Normal");
                this.store.advice.set(data.visitHeaderEntity.advice || "");
                this.store.doctorName.set(data.visitHeaderEntity.doctorName || "");
                this.store.doctorPrivateNotes.set(data.visitHeaderEntity.doctorPrivateNotes || "");
                this.store.nextVisitMode.set(data.visitHeaderEntity.followUpMode || "in_person");
                this.store.instructionsForNextVisit.set(data.visitHeaderEntity.followUpInstruction || "");
                this.store.branch.set(data.visitHeaderEntity.branchId || null);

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
                this.store.menstrualStatus.set(gyn.menstrualStatus || null);
                this.store.menopauseAttainedYear.set(gyn.menarche?.toString() || "");
                this.store.lmp.set(gyn.lmp ? dayjs(gyn.lmp, "YYYY-DD-MM").format("DD-MM-YYYY") : "");
                // this.store.lmp.set(gyn.lmp ? dayjs(gyn.lmp).format("DD-MM-YYYY") : "");

                this.store.para.set(gyn.para?.toString() || "");
                this.store.contraception.set(gyn.contraception || null);

                this.store.menstrualPattern.set(gyn.menstrualPattern || null);
                this.store.menarcheAge.set(gyn.menarche?.toString() || "");
                this.store.flow.set(gyn.flow || null);
                this.store.cycleLength.set(gyn.cycleLength?.toString() || "");
                this.store.bleedingDuration.set(gyn.bleedingDuration?.toString() || "");
                this.store.painWithPeriods.set(gyn.painWithPeriods || null);
                // painDuration
                if (gyn.painDuration) {
                    const days = [];
                    for (let i = 1; i <= gyn.painDuration; i++) days.push(i.toString());
                    this.store.durationOfPain.set(days);
                }

                this.store.interMenstrualBleeding.set(gyn.interMenstrualSpotting ? "yes" : "no");
                this.store.postCoitalBleeding.set(gyn.postcoitalBleeding ? "yes" : "no");

                this.store.micturition.set(gyn.micturition || null);
                this.store.micturitionComments.set(gyn.micturitionComments || "");
                this.store.bowels.set(gyn.bowels || null);
                this.store.bowelsComments.set(gyn.bowelsComments || "");
                this.store.complaints.set(gyn.presentComplaints || "");
                this.store.recentWeightChange.set(gyn.weightChanges || null);
                this.store.recentWeightChangeComments.set(gyn.weightChangeComments || "");

                this.store.cervicalScreeningDone.set(gyn.cervicalScreeningDone || null);
                this.store.cervicalScreeningType.set(gyn.cervicalScreeningType || null);
                this.store.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate ? new Date(gyn.cervicalScreeningDate) : null);
                this.store.cervicalScreeningResult.set(gyn.cervicalScreeningResult || null);
            }

            // Examination Entity
            if (data.examinationEntity) {
                this.store.visitExaminationId = data.examinationEntity.visitExaminationId || 0; // Store for update
                const exam = data.examinationEntity;
                this.store.height.set(exam.examHeight?.toString() || "");
                this.store.weight.set(exam.examWeight?.toString() || "");
                this.store.bmi.set(exam.examBmi?.toString() || "");
                this.store.pulse.set(exam.examPulse?.toString() || "");
                this.store.bpSystolic.set(exam.examBpSystolic?.toString() || "");
                this.store.bpDiastolic.set(exam.examBpDiastolic?.toString() || "");
                this.store.pallor.set(exam.pallor || "");
                this.store.goiter.set(exam.thyroid || "");
                this.store.cvs.set(exam.cvs || "");
                this.store.breasts.set(exam.breats || "");
                this.store.rs.set(exam.respiratorySystem || "");
                this.store.pa.set(exam.perAbdomen || "");
                this.store.veVV.set(exam.vaginaVulva || "");
                this.store.cervix.set(exam.cervix || "");
                this.store.uterus.set(exam.uterus || "");
                this.store.adnexa.set(exam.adnexa || "");
            }

            // Diagnosis
            this.store.diagnosisStore.diagnosisEntityIds.clear();
            this.store.diagnosisStore.diagnosisFollowupIds.clear();

            if (data.diagnosisEntityList) {
                // Map API response to UI rows
                this.store.diagnosisRows = data.diagnosisEntityList.map((d, index) => {
                    const rowId = `curr-${index + 1}`;
                    if (d.visitDiagnosisId) {
                        this.store.diagnosisStore.diagnosisEntityIds.set(rowId, d.visitDiagnosisId); // Store ID map
                    }
                    return {
                        id: rowId,
                        diagnosis: d.diagnosisName || d.icdCode || "", // Using diagnosisName if available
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
                this.store.activeDiagnoses = data.diagnosisFollowupEntityList.map((d, index) => {
                    const rowId = `active-${index + 1}`;
                    // Store both visitDiagnosisId (link to original) and diagnosisFollowupId (for this visit update)
                    if (d.diagnosisFollowupId) {
                        this.store.diagnosisStore.diagnosisFollowupIds.set(rowId, d.diagnosisFollowupId);
                    }
                    // We might need to store visitDiagnosisId too if it's needed for update payload

                    return {
                        id: rowId,
                        diagnosis: (d as any).diagnosisName || "", // diagnosisName from API or fallback
                        icd: "",
                        status: "CLINICAL",
                        plan: d.treatment || "",
                        notes: d.notes || "",
                        visitDate: new Date(), // Placeholder
                        action: d.diagnosisStatus || undefined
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
                    const pId = p.presscriptionId || 0;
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
        });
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
                if (!this.store.editData) {
                    const prevFollowUps = this.store.previousVisitData.diagnosisFollowupEntityList || [];
                    const prevNewDiagnoses = this.store.previousVisitData.diagnosisEntityList || [];

                    const mappedFollowUps = prevFollowUps.map((d: any, index: number) => ({
                        id: `active-prev-${index + 1}`,
                        diagnosis: d.diagnosis || "",
                        icd: d.icdCode || "",
                        status: d.diagnosisStatus || "CLINICAL",
                        plan: d.treatment || "",
                        notes: d.notes || "",
                        newPlan: "",
                        newNotes: "",
                        newStatus: "CLINICAL", // Default for new action
                        visitDate: d.visitDate ? new Date(d.visitDate) : new Date(),
                        action: undefined
                    }));

                    const mappedNewDiagnoses = prevNewDiagnoses.map((d: any, index: number) => ({
                        id: `active-new-${index + 1}`,
                        diagnosis: d.icdCode || "", // API often returns name in icdCode field based on previous observation, or use d.diagnosis if available
                        icd: d.icdCode || "",
                        status: d.diagnosisInitialStatus || "CLINICAL",
                        plan: d.diagnosisTreatment || "",
                        notes: d.notes || "",
                        newPlan: "",
                        newNotes: "",
                        newStatus: "CLINICAL",
                        visitDate: this.store.previousVisitData.visitHeaderEntity?.visitDate ? new Date(this.store.previousVisitData.visitHeaderEntity.visitDate) : new Date(),
                        action: undefined
                    }));

                    this.store.activeDiagnoses = [...mappedFollowUps, ...mappedNewDiagnoses];
                }

            } else {
                this.store.previousVisitData = null;
            }
        });
    }
}
