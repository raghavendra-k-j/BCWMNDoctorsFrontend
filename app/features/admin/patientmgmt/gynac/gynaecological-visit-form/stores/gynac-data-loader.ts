import { action, computed, observable, runInAction } from "mobx";
import type { GynacAddStore } from "./gynac-add-store";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import type { VisitItem } from "../../store";
import dayjs from "dayjs";
import { logger } from "@/core/utils/logger";
import type { DiagnosisRow } from "../../tabs/diagnosis/store/gynac-diagnosis-store";
import { GynacService } from "../../../api/services/gynac-services/services";
import { FieldState } from "@/ui/forms/field-state";
import { buildAdviceValidator } from "@/domain/validation/gynac-validations";
import { formatDateShort } from "@/core/utils/date-fmt";
export class GynacDataLoader {
    // Store loaded values as reference for status change re-application
    public loadedMenarche: string = "";
    public loadedMenopauseYear: string = "";

    constructor(private store: GynacAddStore) { }
    async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
        runInAction(() => {
            this.store.initDataLoadState = DataState.loading();
        });

        try {
            this.store.currentPatientId = patientId;
            // Load static data
            this.store.loadBranchOptions();

            // Fetch visit number only in Add mode
            let visitIdForActive: number | string = 0;
            if (!isEditMode && !this.store.editData) {
                const result = await GynacService.getVisitNumber(patientId.toString());
                if (result.isData()) {
                    const num = result.getData();
                    visitIdForActive = num;
                    runInAction(() => {
                        this.store.formStore.visitNumber.set(num.toString());
                        this.store.currentVisitId = num;
                    });

                    // Load Previous Visit Data (currentVisitId - 1)
                    await this.loadPreviousVisitData(patientId, num);

                    // Load Menarche and Height data for auto-fill in Add mode
                    await this.loadMenarcheHeight(patientId, num);
                } else {
                    throw result.getError();
                }
            } else {
                visitIdForActive = this.store.currentVisitId;
            }

            // Fetch active diagnoses for review (always for the patient).
            // In Edit mode we merge this data into existing follow-up rows so
            // Update Review stays intact while Existing Info reflects
            // the latest active-diagnosis API data.
            await this.loadActiveDiagnoses(patientId, visitIdForActive);

            runInAction(() => {
                this.store.initDataLoadState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Failed to load appointment details:", error);
            runInAction(() => {
                this.store.initDataLoadState = DataState.error(toAppError(error));
            });
        }
    }

    async loadActiveDiagnoses(patientId: string, visitId: number | string) {
        try {
            const result = await GynacService.getActiveDiagnosis(patientId, visitId);
            if (result.isData()) {
                logger.info("ActiveDiagnosis API data (for Existing Diagnosis Info)", {
                    patientId,
                    visitId,
                    count: result.data?.length ?? 0,
                    sample: result.data?.[0]
                });
                runInAction(() => {
                    const apiData = result.getData();
                    if (!apiData || apiData.length === 0) {
                        this.store.diagnosisStore.activeDiagnoses = [];
                        return; // Do not overwrite existing data if backend returns empty array
                    }

                    // Merge Active Diagnosis API data into existing rows (if any),
                    // keyed by visitDiagnosisId. This keeps follow-up state
                    // (action/newStatus/newPlan/newNotes) while refreshing
                    // the Existing Info fields from the API.
                    const existingByVisitId = new Map<number, DiagnosisRow>();
                    this.store.diagnosisStore.activeDiagnoses.forEach((row) => {
                        if (row.visitDiagnosisId !== undefined && row.visitDiagnosisId !== null) {
                            existingByVisitId.set(row.visitDiagnosisId, row);
                        }
                    });

                    const merged: DiagnosisRow[] = apiData.map((item: any, index: number) => {
                        const initialOrigin = (item.origin || item.diagnosisInitialStatus) as 'CLINICAL' | 'CONFIRMED' | undefined;
                        const visitDiagnosisId = item.visitDiagnosisId as number | undefined;
                        const existing = visitDiagnosisId !== undefined ? existingByVisitId.get(visitDiagnosisId) : undefined;

                        const rowId = existing?.id ?? `api-${item.visitDiagnosisId}`;

                        // Store the visitDiagnosisId in the map for payload building
                        if (visitDiagnosisId !== undefined && visitDiagnosisId !== null) {
                            this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, visitDiagnosisId);
                        }

                        // Base fields from API (Existing Info)
                        const baseDiagnosis = item.diagnosisName || item.icdCode || " ";
                        const basePlan = item.treatment || item.diagnosisTreatment || "";
                        const baseNotes = item.notes || "";

                        const row: DiagnosisRow = {
                            id: rowId,
                            visitDiagnosisId: visitDiagnosisId,
                            diagCode: item.diagCode || existing?.diagCode || 0,
                            diagnosis: baseDiagnosis,
                            diagnosisName: item.diagnosisName || item.icdCode || "",
                            icd: item.icdCode || existing?.icd || "",
                            status: existing?.status ?? (initialOrigin || null),
                            plan: existing?.plan ?? basePlan,
                            notes: existing?.notes ?? new FieldState<string>(baseNotes, { validator: buildAdviceValidator() }),
                            // Preserve Update Review state if it exists; otherwise start empty (Add mode).
                            action: existing?.action,
                            newStatus: existing?.newStatus,
                            newPlan: existing?.newPlan,
                            newNotes: existing?.newNotes ?? new FieldState<string>("", { validator: buildAdviceValidator() }),
                        };

                        if (index === 0) {
                            logger.info("Merged active diagnosis row (Existing + Review state)", {
                                rowId,
                                visitDiagnosisId,
                                diagnosis: row.diagnosis,
                                status: row.status,
                                plan: row.plan,
                                notes: row.notes,
                                action: row.action,
                                newStatus: row.newStatus,
                                newPlan: row.newPlan,
                                newNotes: row.newNotes
                            });
                        }

                        return row;
                    });

                    this.store.diagnosisStore.activeDiagnoses = merged;
                });
            }
        } catch (error) {
            logger.error("Failed to load active diagnoses:", error);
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
            this.store.currentPatientId = patientId;

            try {
                // Visit Details
                if (data.visitHeaderEntity) {
                    this.store.visitApptStore.onVisitDetailsLoaded(data.visitHeaderEntity.appointmentId);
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

                    const followUpUnit = data.visitHeaderEntity.followUpUnit || "none";
                    this.store.followUpUnit.set(followUpUnit);
                    this.store.followUpValue.set(data.visitHeaderEntity.followUpValue?.toString() || "");

                    // Extract parentVisitId from GET response during edit load 7-03-2026
                    this.store.parentVisitId = data.visitHeaderEntity.parentVisitId || null;

                    this.store.formStore.branch.set(data.visitHeaderEntity.branchId || null);
                    this.store.formStore.branchName.set(data.visitHeaderEntity.branchName || "");

                    if (followUpUnit === "specificDate" && data.visitHeaderEntity.followUpDate) {
                        this.store.followUpDate.set(new Date(data.visitHeaderEntity.followUpDate));
                    } else if (followUpUnit === "none") {
                        this.store.followUpDate.set(null);
                    } else if (data.visitHeaderEntity.followUpDate && (followUpUnit === "days" || followUpUnit === "weeks")) {
                        // For days/weeks, the date is calculated, but we should populate it 
                        // so it shows up in the UI read-only field
                        this.store.followUpDate.set(new Date(data.visitHeaderEntity.followUpDate));
                    } else if (!data.visitHeaderEntity.followUpUnit && data.visitHeaderEntity.followUpDate) {
                        // Fallback: if no unit but date exists, it must be specific date
                        this.store.followUpUnit.set("specificDate");
                        this.store.followUpDate.set(new Date(data.visitHeaderEntity.followUpDate));
                    }
                }

                // Gynaecology Details
                // Updated to use the correct key (`gynaecologyDetails`) for proper data binding.14/Apr/2026
                if (data.gynaecologyDetails) {
                    this.store.gyneVisitId = data.gynaecologyDetails.gyneVisitId || 0; // Store for update
                    const gyn = data.gynaecologyDetails;
                    this.store.formStore.menstrualStatus.set(gyn.menstrualStatus || null);
                    this.store.formStore.menopauseAttainedYear.set(gyn.menopauseAttainedYear || "");
                    this.store.formStore.lmp.set(gyn.lmp ? formatDateShort(new Date(gyn.lmp)) : "");
                    // this.store.formStore.lmp.set(gyn.lmp ? dayjs(gyn.lmp).format("DD-MM-YYYY") : "");

                    this.store.formStore.para.set(gyn.para?.toString() || "");
                    this.store.formStore.contraception.set(gyn.contraception || null);

                    this.store.formStore.menstrualPattern.set(gyn.menstrualPattern || null);
                    this.loadedMenarche = gyn.menarche?.toString() || "";
                    this.loadedMenopauseYear = gyn.menopauseAttainedYear || "";

                    this.store.formStore.menarcheAge.set(this.loadedMenarche);
                    this.store.formStore.menopauseAttainedYear.set(this.loadedMenopauseYear);

                    this.store.formStore.flow.set(gyn.flow || null);
                    this.store.formStore.cycleLength.set(gyn.cycleLength?.toString() || "");
                    this.store.formStore.bleedingDuration.set(gyn.bleedingDuration || "");
                    this.store.formStore.painWithPeriods.set(gyn.painWithPeriods || null);
                    this.store.formStore.durationOfPain.set(gyn.painDuration || []);

                    this.store.formStore.interMenstrualBleeding.set(gyn.interMenstrualSpotting === true ? "yes" : (gyn.interMenstrualSpotting === false ? "no" : ""));
                    this.store.formStore.postCoitalBleeding.set(gyn.postcoitalBleeding === true ? "yes" : (gyn.postcoitalBleeding === false ? "no" : ""));
                    //14/APR/2026 ADDED menstrualComments AND coitalHistory
                    this.store.formStore.menstrualComments.set(gyn.menstrualComments || "");
                    this.store.formStore.coitalHistory.set(gyn.coitalHistory || "");

                    this.store.formStore.micturition.set(gyn.micturition || []);
                    this.store.formStore.micturitionComments.set(gyn.micturitionComments || "");
                    this.store.formStore.bowels.set(gyn.bowels || null);
                    this.store.formStore.bowelsComments.set(gyn.bowelsComments || "");
                    this.store.formStore.complaints.set(gyn.presentComplaints || "");
                    this.store.formStore.recentWeightChange.set(gyn.weightChanges || null);
                    this.store.formStore.recentWeightChangeComments.set(gyn.weightChangeComments || "");

                    this.store.formStore.cervicalScreeningDone.set(gyn.cervicalScreeningDone || null);
                    this.store.formStore.cervicalScreeningType.set(gyn.cervicalScreeningType || null);
                    //APR/2026 Datatype chnages as string to accept year cervicalScreeningLastDate
                    this.store.formStore.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate || "");
                    this.store.formStore.cervicalScreeningResult.set(gyn.cervicalScreeningResult || null);
                    //14/APR/2026 ADDED cervicalScreeningComments
                    this.store.formStore.cervicalScreeningComments.set(gyn.cervicalScreeningComments || "");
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
                    this.store.diagnosisStore.diagnosisRows = data.diagnosisEntityList.map((d: any, index: number) => {
                        const rowId = `curr-${index + 1}`;
                        if (d.visitDiagnosisId) {
                            this.store.diagnosisStore.diagnosisEntityIds.set(rowId, d.visitDiagnosisId);
                        }
                        return {
                            id: rowId,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagCode: d.diagCode || 0,
                            diagnosis: d.diagnosisName || d.icdCode || "", // Using diagnosisName if available
                            diagnosisName: d.diagnosisName || d.icdCode || "",
                            icd: d.icdCode || "",
                            status: d.diagnosisInitialStatus || null,
                            plan: d.diagnosisTreatment || "",
                            notes: new FieldState<string>(d.notes || "", { validator: buildAdviceValidator() }),
                            newNotes: new FieldState<string>("", { validator: buildAdviceValidator() }),
                            action: d.diagnosisFinalStatus === 'RESOLVED' ? 'Resolved' : 'Maintain Active'
                        } as DiagnosisRow;
                    });
                }

                // Active Diagnosis (Follow Ups)
                if (data.diagnosisFollowupEntityList) {
                    this.store.diagnosisStore.activeDiagnoses = data.diagnosisFollowupEntityList.map((d: any, index: number): DiagnosisRow => {
                        const rowId = `active-${index + 1}`;
                        // Store both visitDiagnosisId (link to original) and diagnosisFollowupId (for this visit update)
                        // Always map from main visit-details endpoint; avoid truthy check so 0 is not lost.
                        if (d.visitDiagnosisId !== undefined && d.visitDiagnosisId !== null &&
                            d.diagnosisFollowupId !== undefined && d.diagnosisFollowupId !== null) {
                            this.store.diagnosisStore.diagnosisFollowupIds.set(d.visitDiagnosisId, d.diagnosisFollowupId);
                        }
                        if (d.visitDiagnosisId) {
                            this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, d.visitDiagnosisId);
                        }

                        const initialOrigin = (d.origin || d.initialOrigin) as '' | '' | undefined;

                        let mappedAction = undefined;
                        if (d.diagnosisStatus === 'RESOLVED') mappedAction = 'Resolved';
                        else if (d.diagnosisStatus === 'Ruled-Out') mappedAction = 'Ruled-Out';
                        else if (d.diagnosisStatus === 'ACTIVE') mappedAction = 'Maintain Active';

                        const row: DiagnosisRow = {
                            id: rowId,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagCode: d.diagCode || 0,
                            diagnosis: d.diagnosisName || d.diagnosis || "", // diagnosisName from API or fallback
                            diagnosisName: d.diagnosisName || d.diagnosis || "",
                            icd: "",
                            status: initialOrigin || null,
                            plan: d.treatment || "",
                            notes: new FieldState<string>(d.notes || "", { validator: buildAdviceValidator() }),
                            action: mappedAction,
                            newStatus: initialOrigin || undefined,
                            newPlan: d.treatment || undefined,
                            newNotes: new FieldState<string>(d.notes || "", { validator: buildAdviceValidator() })
                        };

                        logger.info("Loaded follow-up row from visit details", {
                            rowId,
                            diagnosisFollowupId: d.diagnosisFollowupId,
                            visitDiagnosisId: d.visitDiagnosisId,
                            patientId: this.store.currentPatientId
                        });

                        return row;
                    });
                }

                // Prescription
                if (data.prescriptionDetailsEntities) {
                    const meds = data.prescriptionDetailsEntities
                        .filter((p: any) => !p.isCurrentMedication)
                        .map((p: any) => {
                            const pId = p.presscriptionId ?? 0;
                            return {
                                id: pId,
                                medName: p.medName || "",
                                dose: p.dose || "",
                                frequency: p.frequency || "",
                                duration: p.duration || "",
                                instructions: p.instructions || "",
                                medIntakeTiming: p.medIntakeTiming || "",
                                routeOfAdministration: p.routeOfAdministration || "",
                                isCurrentMedication: false
                            };
                        });
                    this.store.prescriptionStore.loadPrescriptions(meds);
                }

                // Investigations
                this.store.investigationIds.clear();
                if (data.investigationHistoryEntity) {
                    const tests = data.investigationHistoryEntity.map((inv: any, index: number) => {
                        if (inv.investigationId) {
                            this.store.investigationIds.set(index, inv.investigationId);
                        }
                        return {
                            test: inv.test || "",
                            scans: inv.scans || ""
                        };
                    });

                    if (tests.length > 0) {
                        this.store.labTest.set(tests[0].test || "");
                        this.store.scans.set(tests[0].scans || "");
                    }
                }

                this.store.initDataLoadState = DataState.data(undefined);
                this.store.markAsSaved();
                this.store.editData = { id: parseInt(visitId) } as VisitItem;

                // Load Previous Visit Data (currentVisitId - 1)
                this.loadPreviousVisitData(patientId, this.store.editData.id);
            } catch (err) {
                logger.error("Error processing visit details:", err);
                this.store.initDataLoadState = DataState.error(toAppError(err));
            }
        });
    }

    async loadPreviousVisitData(patientId: string, currentVisitId: number) {
        if (currentVisitId <= 1) {
            runInAction(() => {
                this.store.previousVisitData = null;
                this.store.previousVisitLoadState = DataState.init();
            });
            return;
        }

        runInAction(() => {
            this.store.previousVisitLoadState = DataState.loading();
        });

        const prevId = currentVisitId - 1;
        const result = await GynacService.getVisitDetails(patientId, prevId.toString());

        runInAction(() => {
            if (result.isData()) {
                this.store.previousVisitData = result.getData();
                this.store.previousVisitLoadState = DataState.data(undefined);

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
                        const rowId = `active-prev-${index + 1}`;

                        // Store visitDiagnosisId in the map for payload building
                        if (d.visitDiagnosisId) {
                            this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, d.visitDiagnosisId);
                        }

                        return {
                            id: rowId,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagCode: d.diagCode || 0,
                            diagnosis: d.diagnosis || d.diagnosisName || "",
                            icd: d.icdCode || "",
                            status: diagnosisStatus || null,
                            plan: d.treatment || "",
                            notes: new FieldState<string>(d.notes || "", { validator: buildAdviceValidator() }),
                            newPlan: "",
                            newNotes: new FieldState<string>("", { validator: buildAdviceValidator() }),
                            newStatus: undefined,
                            visitDate: d.visitDate ? new Date(d.visitDate) : new Date(),
                            action: undefined
                        } as DiagnosisRow;
                    });

                    const mappedNewDiagnoses = prevNewDiagnoses.map((d: any, index: number) => {
                        const diagnosisInitialStatus = d.diagnosisInitialStatus as '' | '' | undefined;
                        const rowId = `active-new-${index + 1}`;

                        // Store visitDiagnosisId in the map for payload building
                        if (d.visitDiagnosisId) {
                            this.store.diagnosisStore.activeDiagnosisVisitIds.set(rowId, d.visitDiagnosisId);
                        }

                        return {
                            id: rowId,
                            visitDiagnosisId: d.visitDiagnosisId,
                            diagCode: d.diagCode || 0,
                            diagnosis: d.diagnosisName || d.icdCode || "", // API often returns name in icdCode field based on previous observation, or use d.diagnosis if available
                            diagnosisName: d.diagnosisName || d.icdCode || "",
                            icd: d.icdCode || "",
                            status: diagnosisInitialStatus || null,
                            plan: d.diagnosisTreatment || "",
                            notes: new FieldState<string>(d.notes || "", { validator: buildAdviceValidator() }),
                            newPlan: "",
                            newNotes: new FieldState<string>("", { validator: buildAdviceValidator() }),
                            newStatus: undefined,
                            visitDate: this.store.previousVisitData.visitHeaderEntity?.visitDate ? new Date(this.store.previousVisitData.visitHeaderEntity.visitDate) : new Date(),
                            action: undefined
                        } as DiagnosisRow;
                    });

                    this.store.diagnosisStore.activeDiagnoses = [...mappedFollowUps, ...mappedNewDiagnoses];
                }

                // Auto-fill logic based on visit category
                if (!this.store.isEdit) {
                    const category = this.store.formStore.visitCategory.value;
                    if (category === "Follow-up") {
                        // For Follow-up: Automatically fill all fields
                        this.store.formStore.toggleHopiAutoFill(true);
                        this.store.formStore.toggleCervicalAutoFill(true);
                        this.store.formStore.toggleMenstrualAutoFill(true);
                        this.store.formStore.toggleOtherAutoFill(true);
                    } else {
                        // For New or others: Auto-fill Cervical Screening by default, but leave Visit Details (HOPI) unchecked
                        this.store.formStore.toggleHopiAutoFill(false);
                        this.store.formStore.toggleCervicalAutoFill(true);
                    }
                }

            } else {
                this.store.previousVisitData = null;
                this.store.previousVisitLoadState = DataState.init();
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
                        this.loadedMenarche = data.menarche.toString();
                        this.store.formStore.menarcheAge.set(this.loadedMenarche);
                        logger.debug("Loaded menarche age:", data.menarche);
                    }

                    // Populate height if available
                    if (data.height !== null && data.height !== undefined) {
                        this.store.formStore.height.set(data.height.toString());
                        logger.debug("Loaded height:", data.height);
                    }

                    // Populate menopause year if available
                    if (data.menopauseYear !== null && data.menopauseYear !== undefined && data.menopauseYear !== "") {
                        this.loadedMenopauseYear = data.menopauseYear;
                        this.store.formStore.menopauseAttainedYear.set(this.loadedMenopauseYear);
                        logger.debug("Loaded menopause year:", data.menopauseYear);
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
