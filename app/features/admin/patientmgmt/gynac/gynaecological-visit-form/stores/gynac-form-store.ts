
import * as GynacValidators from "@/domain/validation/gynac-validations";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { PatientMedHistoryUpsertReq } from "@/domain/medical-history/models/patient-med-history-upsert";
import type { SharedMedicalHistoryStore } from "@/features/admin/patientmgmt/medical-history/shared-tab/store";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import dayjs from "dayjs";
import { action, computed, makeObservable, reaction, runInAction } from "mobx";

import { ExaminationReqSchema } from "../../../api/models/gynac-models/examination-req";
import { GynaecologyReqSchema } from "../../../api/models/gynac-models/gynaecology-req";
import type { VisitDetailsResponse } from "../../../api/models/gynac-models/visit-details-response";
import { VisitHeaderReqSchema } from "../../../api/models/gynac-models/visit-header-req";
import type { GynacAddStore } from "./gynac-add-store";
import { logger } from "@/core/utils/logger";
import { DEFAULT_ONLINE_BRANCH_NAME } from "@/domain/facilitymgmt/constants/branch-const";
import { setupMultiSelectSorting } from "@/ui/forms/field-sorting";

export class GynacFormStore {
    form = new FieldsController();
    parentStore: GynacAddStore;

    //region Visit Details Fields
    visitType!: FieldState<string>;
    visitNumber!: FieldState<string>;
    visitDate!: FieldState<Date | null>;
    visitTime!: FieldState<string>;
    seenBy!: FieldState<string>;
    consultationMode!: FieldState<string | null>;
    visitCategory!: FieldState<string | null>;
    branch!: FieldState<number | null>;
    branchName!: FieldState<string>;
    doctorPrivateNotes!: FieldState<string>;
    //endregion

    //region Obstetric History Fields
    menstrualStatus!: FieldState<string | null>;
    menopauseAttainedYear!: FieldState<string>;
    lmp!: FieldState<string>;
    para!: FieldState<string>;
    contraception!: FieldState<string | null>;
    cervicalScreeningDone!: FieldState<string | null>;
    cervicalScreeningType!: FieldState<string | null>;
    cervicalScreeningLastDate!: FieldState<string>;
    cervicalScreeningResult!: FieldState<string | null>;
    cervicalScreeningComments!: FieldState<string>;
    previousSmear!: FieldState<string>;
    menstrualCycles!: FieldState<string>;
    //endregion

    //region Menstrual Pattern Fields
    menstrualPattern!: FieldState<string | null>;
    menarcheAge!: FieldState<string>;
    flow!: FieldState<string | null>;
    cycleLength!: FieldState<string>;
    bleedingDuration!: FieldState<string>;
    painWithPeriods!: FieldState<string | null>;
    durationOfPain!: FieldState<string[]>;
    interMenstrualBleeding!: FieldState<string | null>;
    postCoitalBleeding!: FieldState<string | null>;
    menstrualComments!: FieldState<string>;
    coitalHistory!: FieldState<string>;
    //endregion

    //region Presenting Complaints Additional Fields
    micturition!: FieldState<string[]>;
    micturitionComments!: FieldState<string>;
    bowels!: FieldState<string | null>;
    bowelsComments!: FieldState<string>;
    complaints!: FieldState<string>;
    recentWeightChange!: FieldState<string | null>;
    recentWeightChangeComments!: FieldState<string>;
    //endregion

    //region Physical Examinations Fields
    height!: FieldState<string>;
    weight!: FieldState<string>;
    bmi!: FieldState<string>;
    pallor!: FieldState<string>;
    goiter!: FieldState<string>;
    pulse!: FieldState<string>;
    bpSystolic!: FieldState<string>;
    bpDiastolic!: FieldState<string>;
    cvs!: FieldState<string>;
    breasts!: FieldState<string>;
    rs!: FieldState<string>;
    pa!: FieldState<string>;
    //endregion

    //region VE Fields
    veVV!: FieldState<string>;
    cervix!: FieldState<string>;
    uterus!: FieldState<string>;
    adnexa!: FieldState<string>;
    //endregion

    //region Clinical Assessment Fields
    impression!: FieldState<string>;
    risks!: FieldState<string>;
    doctorNotes!: FieldState<string>;
    doctorName!: FieldState<string>;
    //endregion

    //region Investigations Fields
    labTest!: FieldState<string>;
    scans!: FieldState<string>;
    //endregion

    get menarcheAgeWarning() {
        return this.menarcheAge.warning;
    }


    constructor(parentStore: GynacAddStore) {
        this.parentStore = parentStore;
        this.initFields();
        this.setupReactions();
        makeObservable(this, {
            resetForm: action,
            populateForm: action,
            menarcheAgeWarning: computed,
            autoFillHOPI: action,
            autoFillCervicalScreening: action,
            autoFillMenstrualDetails: action,
            autoFillOtherDetails: action,
            autoFillAll: action,
            clearHOPI: action,
            clearCervicalScreening: action,
            clearMenstrualDetails: action,
            clearOtherDetails: action,
            clearAll: action
        });
    }

    //region Initialization
    private initFields() {
        // Visit Details
        this.visitType = this.form.field<string>("visitType", "");
        this.visitNumber = this.form.field<string>("visitNumber", "");
        this.visitDate = this.form.field<Date | null>("visitDate", new Date());
        this.visitTime = this.form.field<string>("visitTime", dayjs().format("HH:mm"));
        //27-03-2026 current-user doctor saluation is added
        const session = this.parentStore.sessionStore;
        const defaultSeenBy = session.isAdminLoggedIn ? session.adminUser.staffId : "";
        const defaultDoctorName = session.isAdminLoggedIn ? session.adminUser.fullNameWithSalutation : (session.isLoggedIn ? session.currentUser.fullName : "");
        this.seenBy = this.form.field<string>("seenBy", defaultSeenBy);
        this.doctorName = this.form.field<string>("doctorName", defaultDoctorName);

        this.consultationMode = this.form.field<string | null>("consultationMode", "Online");
        this.visitCategory = this.form.field<string | null>("visitCategory", "");
        this.branch = this.form.field<number | null>("branch", null);
        this.branchName = this.form.field<string>("branchName", "");

        this.doctorPrivateNotes = this.form.field<string>("doctorPrivateNotes", "", { validator: GynacValidators.buildComplaintsValidator() });
        // Obstetric History
        this.menstrualStatus = this.form.field<string | null>("menstrualStatus", null);
        this.menopauseAttainedYear = this.form.field<string>("menopauseAttainedYear", "", {
            validator: GynacValidators.buildMenopauseYearValidator({ isRequired: () => this.menstrualStatus.value === "Post Menopausal" })
        });
        this.lmp = this.form.field<string>("lmp", "", {
            validator: (value) => {
                if (this.parentStore.isEdit) return null;
                return GynacValidators.buildLmpValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" })(value);
            }
        });
        this.para = this.form.field<string>("para", "", {
            validator: GynacValidators.buildParaValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.contraception = this.form.field<string | null>("contraception", null, {
            validator: GynacValidators.buildContraceptionValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });

        this.cervicalScreeningDone = this.form.field<string | null>("cervicalScreeningDone", null);
        this.cervicalScreeningType = this.form.field<string | null>("cervicalScreeningType", null, {
            validator: GynacValidators.buildCervicalScreeningTypeValidator({ isRequired: () => this.cervicalScreeningDone.value === "Yes" })
        });
        this.cervicalScreeningLastDate = this.form.field<string>("cervicalScreeningLastDate", "", {
            validator: GynacValidators.buildCervicalScreeningLastDateValidator({ isRequired: () => this.cervicalScreeningDone.value === "Yes" })
        });
        this.cervicalScreeningResult = this.form.field<string | null>("cervicalScreeningResult", null, {
            validator: GynacValidators.buildCervicalScreeningResultValidator({ isRequired: () => this.cervicalScreeningDone.value === "Yes" })
        });
        this.cervicalScreeningComments = this.form.field<string>("cervicalScreeningComments", "", {
            validator: (val) => {
                if (this.cervicalScreeningResult.value === "Abnormal" && !val) return "Details are required for abnormal results";
                if (val && val.length > 500) return "Max 500 characters allowed";
                return null;
            }
        });
        this.previousSmear = this.form.field<string>("previousSmear", "");
        this.menstrualCycles = this.form.field<string>("menstrualCycles", "");

        // Menstrual Pattern
        this.menstrualPattern = this.form.field<string | null>("menstrualPattern", null, {
            validator: GynacValidators.buildMenstrualPatternValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.menarcheAge = this.form.field<string>("menarcheAge", "", {
            validator: GynacValidators.buildMenarcheAgeValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" }),
            warningValidator: GynacValidators.getMenarcheAgeWarning
        });
        this.flow = this.form.field<string | null>("flow", null, {
            validator: GynacValidators.buildFlowValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.cycleLength = this.form.field<string>("cycleLength", "", {
            validator: GynacValidators.buildCycleLengthValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.bleedingDuration = this.form.field<string>("bleedingDuration", "", {
            validator: GynacValidators.buildBleedingDurationValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.painWithPeriods = this.form.field<string | null>("painWithPeriods", null, {
            validator: GynacValidators.buildPainWithPeriodsValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "Post Menopausal" })
        });
        this.durationOfPain = this.form.field<string[]>("durationOfPain", []);
        this.interMenstrualBleeding = this.form.field<string | null>("interMenstrualBleeding", "");
        this.postCoitalBleeding = this.form.field<string | null>("postCoitalBleeding", "");
        this.menstrualComments = this.form.field<string>("menstrualComments", "");
        this.coitalHistory = this.form.field<string>("coitalHistory", "");

        // Presenting Complaints Additional
        this.micturition = this.form.field<string[]>("micturition", []);
        this.micturitionComments = this.form.field<string>("micturitionComments", "", { validator: GynacValidators.buildCommentsValidator({ label: "Micturition comments" }) });
        this.bowels = this.form.field<string | null>("bowels", null);
        this.bowelsComments = this.form.field<string>("bowelsComments", "", { validator: GynacValidators.buildCommentsValidator({ label: "Bowels comments" }) });
        this.complaints = this.form.field<string>("complaints", "", { validator: GynacValidators.buildComplaintsValidator() });
        this.recentWeightChange = this.form.field<string | null>("recentWeightChange", "");
        this.recentWeightChangeComments = this.form.field<string>("recentWeightChangeComments", "", { validator: GynacValidators.buildCommentsValidator({ label: "Weight change comments" }) });

        // Physical Examinations
        this.height = this.form.field<string>("height", "", { validator: GynacValidators.buildHeightValidator() });
        this.weight = this.form.field<string>("weight", "", { validator: GynacValidators.buildWeightValidator() });
        this.bmi = this.form.field<string>("bmi", "");
        this.pallor = this.form.field<string>("pallor", "");
        this.goiter = this.form.field<string>("goiter", "");
        this.pulse = this.form.field<string>("pulse", "", { validator: GynacValidators.buildPulseValidator() });
        this.bpSystolic = this.form.field<string>("bpSystolic", "", { validator: GynacValidators.buildBpSystolicValidator() });
        this.bpDiastolic = this.form.field<string>("bpDiastolic", "", { validator: GynacValidators.buildBpDiastolicValidator() });
        this.cvs = this.form.field<string>("cvs", "");
        this.breasts = this.form.field<string>("breasts", "");
        this.rs = this.form.field<string>("rs", "");
        this.pa = this.form.field<string>("pa", "");

        // VE
        this.veVV = this.form.field<string>("veVV", "", { validator: GynacValidators.buildVevvValidator() });
        this.cervix = this.form.field<string>("cervix", "", { validator: GynacValidators.buildCervixValidator() });
        this.uterus = this.form.field<string>("uterus", "", { validator: GynacValidators.buildUterusValidator() });
        this.adnexa = this.form.field<string>("adnexa", "", { validator: GynacValidators.buildAdnexaValidator() });

        // Clinical Assessment
        this.impression = this.form.field<string>("impression", "", { validator: GynacValidators.buildImpressionValidator() });
        this.risks = this.form.field<string>("risks", "", { validator: GynacValidators.buildRisksValidator() });
        this.doctorNotes = this.form.field<string>("doctorNotes", "", { validator: GynacValidators.buildDoctorNotesValidator() });
        this.doctorName = this.form.field<string>("doctorName", "");

        // Investigations
        this.labTest = this.form.field<string>("labTest", "", { validator: GynacValidators.buildTestsValidator() });
        this.scans = this.form.field<string>("scans", "", { validator: GynacValidators.buildScansValidator() });
    }

    private setupReactions() {
        this.setupBmiCalculation();
        this.setupMenstrualReset();
        this.setupScreeningReset();
        setupMultiSelectSorting(this.durationOfPain);
        setupMultiSelectSorting(this.micturition);
    }



    private setupMenstrualReset() {
        reaction(
            () => this.menstrualStatus.value,
            (status) => {
                runInAction(() => {
                    if (status !== "Reproductive") this.lmp.set("");
                    if (status !== "Post Menopausal") this.menopauseAttainedYear.set("");

                    // Re-apply loaded values if they exist and are appropriate for the new status
                    if (status === "Post Menopausal") {
                        if (!this.menopauseAttainedYear.value && this.parentStore.dataLoader.loadedMenopauseYear) {
                            this.menopauseAttainedYear.set(this.parentStore.dataLoader.loadedMenopauseYear);
                        }
                    }

                    if (status === "Reproductive" || status === "Post Menopausal") {
                        if (!this.menarcheAge.value && this.parentStore.dataLoader.loadedMenarche) {
                            this.menarcheAge.set(this.parentStore.dataLoader.loadedMenarche);
                        }
                    }

                    if (status === "Pre-Menarche" || !status) {
                        this.para.set("");
                        this.contraception.set(null);
                        this.menstrualPattern.set(null);
                        this.menarcheAge.set("");
                        this.flow.set(null);
                        this.cycleLength.set("");
                        this.bleedingDuration.set("");
                        this.painWithPeriods.set(null);
                    }
                });
            }
        );
    }

    private setupScreeningReset() {
        reaction(
            () => this.cervicalScreeningDone.value,
            (done) => {
                if (done !== "Yes") {
                    runInAction(() => {
                        this.cervicalScreeningType.set(null);
                        this.cervicalScreeningLastDate.set("");
                        this.cervicalScreeningResult.set(null);
                        this.cervicalScreeningComments.set("");
                    });
                }
            }
        );
    }

    private setupBmiCalculation() {
        reaction(
            () => ({ weight: this.weight.value, height: this.height.value }),
            ({ weight, height }) => {
                const w = parseFloat(weight || "");
                const h = parseFloat(height || "");
                if (!isNaN(w) && !isNaN(h) && h > 0) {
                    this.bmi.value = (w / Math.pow(h / 100, 2)).toFixed(1);
                } else {
                    this.bmi.value = "";
                }
            }
        );
    }
    //endregion

    //region Form Operations
    resetForm() {
        this.form.resetForm();
        this.visitDate.set(new Date());
        this.visitTime.set(dayjs().format("HH:mm"));

        if (this.parentStore.sessionStore.isLoggedIn) {
            //27-03-2026 current-user doctor saluation is added
            const session = this.parentStore.sessionStore;
            const user = session.currentUser;
            const doctorName = session.isAdminLoggedIn ? session.adminUser.fullNameWithSalutation : user.fullName;
            this.doctorName.set(doctorName);
            if (user.isStaff) {
                // seenBy expects a numeric ID for the API
                this.seenBy.set((user as any).staffId || "");
            }
        }

        // Default Visit Category
        if (!this.parentStore.isEdit) {
            this.visitCategory.set("OPD Visit");
        }

        this.parentStore.clearAllDiagnoses();
        this.parentStore.prescriptionStore.clearPrescriptions();
        this.form.captureInitialState();
    }

    populateForm(data: VisitDetailsResponse) {
        if (!data) return;

        // Visit Header
        if (data.visitHeaderEntity) {
            const h = data.visitHeaderEntity;
            this.visitDate.set(h.visitDate ? new Date(h.visitDate) : new Date());
            this.visitTime.set(h.visitTime || dayjs().format("HH:mm"));
            this.seenBy.set(h.seenBy?.toString() || "");
            this.doctorName.set(h.doctorName || "");
            this.consultationMode.set(h.consultationMode || "");
            this.visitCategory.set(h.visitCategory || "");
            this.parentStore.advice.set(h.advice || "");
            this.doctorName.set(h.doctorName || "");
            this.doctorPrivateNotes.set(h.doctorPrivateNotes || "");
            this.parentStore.nextVisitMode.set(h.followUpMode || "");
            this.parentStore.instructionsForNextVisit.set(h.followUpInstruction || "");
            this.parentStore.followUpUnit.set(h.followUpUnit || "none");
            this.parentStore.followUpValue.set(h.followUpValue?.toString() || "");
            this.branch.set(h.branchId || null);
            this.branchName.set(h.branchName || "");
        }

        // Gynaecology
        // Updated to use the correct key (`gynaecologyDetails`) for proper data binding.14/Apr/2026
        if (data.gynaecologyDetails) {
            const gyn = data.gynaecologyDetails;
            this.parentStore.gyneVisitId = gyn.gyneVisitId;
            this.complaints.set(gyn.presentComplaints || "");
            this.menstrualStatus.set(gyn.menstrualStatus || "");
            this.cervicalScreeningDone.set(gyn.cervicalScreeningDone || "");
            this.cervicalScreeningType.set(gyn.cervicalScreeningType || "");
            this.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate?.toString() || "");
            this.cervicalScreeningResult.set(gyn.cervicalScreeningResult || "");
            this.cervicalScreeningComments.set(gyn.cervicalScreeningComments || "");
            this.lmp.set(gyn.lmp || "");
            this.menopauseAttainedYear.set(gyn.menopauseAttainedYear || "");
            this.para.set(gyn.para?.toString() || "");
            this.contraception.set(gyn.contraception || "");
            this.menstrualPattern.set(gyn.menstrualPattern || "");
            this.menarcheAge.set(gyn.menarche?.toString() || "");
            this.flow.set(gyn.flow || "");
            this.cycleLength.set(gyn.cycleLength ?? "");
            this.bleedingDuration.set(gyn.bleedingDuration?.toString() || "");
            this.painWithPeriods.set(gyn.painWithPeriods || "");
            this.durationOfPain.set(gyn.painDuration || []);
            this.interMenstrualBleeding.set(gyn.interMenstrualSpotting === true ? "yes" : (gyn.interMenstrualSpotting === false ? "no" : ""));
            this.postCoitalBleeding.set(gyn.postcoitalBleeding === true ? "yes" : (gyn.postcoitalBleeding === false ? "no" : ""));
            this.menstrualComments.set(gyn.menstrualComments || "");
            this.coitalHistory.set(gyn.coitalHistory || "");
            this.micturition.set(gyn.micturition || []);
            this.micturitionComments.set(gyn.micturitionComments || "");
            this.bowels.set(gyn.bowels || null);
            this.bowelsComments.set(gyn.bowelsComments || "");
            this.recentWeightChange.set(gyn.weightChanges || "");
            this.recentWeightChangeComments.set(gyn.weightChangeComments || "");
        }

        // Examination
        if (data.examinationEntity) {
            const ex = data.examinationEntity;
            this.parentStore.visitExaminationId = ex.visitExaminationId;
            this.height.set(ex.examHeight?.toString() || "");
            this.weight.set(ex.examWeight?.toString() || "");
            this.bmi.set(ex.examBmi?.toString() || "");
            this.pulse.set(ex.examPulse?.toString() || "");
            this.bpSystolic.set(ex.examBpSystolic?.toString() || "");
            this.bpDiastolic.set(ex.examBpDiastolic?.toString() || "");
            this.pallor.set(ex.pallor || "");
            this.goiter.set(ex.thyroid || "");
            this.cvs.set(ex.cvs || "");
            this.breasts.set(ex.breats || "");
            this.rs.set(ex.respiratorySystem || "");
            this.pa.set(ex.perAbdomen || "");
            this.veVV.set(ex.vaginaVulva || "");
            this.cervix.set(ex.cervix || "");
            this.uterus.set(ex.uterus || "");
            this.adnexa.set(ex.adnexa || "");
        }

        this.form.captureInitialState();
    }

    autoFillHOPI() {
        const prev = this.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyEntity) return;
        const gyn = prev.gynaecologyEntity;
        const head = prev.visitHeaderEntity;
        this.complaints.set(gyn.presentComplaints || "");
        this.doctorPrivateNotes.set(head?.doctorPrivateNotes || "");
    }

    autoFillCervicalScreening() {
        const prev = this.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyEntity) return;
        const gyn = prev.gynaecologyEntity;
        this.cervicalScreeningDone.set(gyn.cervicalScreeningDone || "");
        this.cervicalScreeningType.set(gyn.cervicalScreeningType || "");
        const screeningDate = gyn.cervicalScreeningDate ? new Date(gyn.cervicalScreeningDate) : null;
        this.cervicalScreeningLastDate.set(screeningDate ? screeningDate.getFullYear().toString() : "");
        this.cervicalScreeningResult.set(gyn.cervicalScreeningResult || "");
        this.cervicalScreeningComments.set(gyn.cervicalScreeningComments || "");
    }

    autoFillMenstrualDetails() {
        const prev = this.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyEntity) return;
        const gyn = prev.gynaecologyEntity;
        this.menstrualStatus.set(gyn.menstrualStatus || "");
        this.lmp.set(gyn.lmp || "");
        this.menopauseAttainedYear.set(gyn.menopauseAttainedYear || "");
        this.para.set(gyn.para?.toString() || "");
        this.contraception.set(gyn.contraception || "");
        this.menstrualPattern.set(gyn.menstrualPattern || "");
        this.menarcheAge.set(gyn.menarche?.toString() || "");
        this.flow.set(gyn.flow || "");
        this.cycleLength.set(gyn.cycleLength ?? "");
        this.bleedingDuration.set(gyn.bleedingDuration?.toString() || "");
        this.painWithPeriods.set(gyn.painWithPeriods || "");
        this.durationOfPain.set(gyn.painDuration || []);
        this.interMenstrualBleeding.set(gyn.interMenstrualSpotting === true ? "yes" : (gyn.interMenstrualSpotting === false ? "no" : ""));
        this.postCoitalBleeding.set(gyn.postcoitalBleeding === true ? "yes" : (gyn.postcoitalBleeding === false ? "no" : ""));
        this.menstrualComments.set(gyn.menstrualComments || "");
    }

    autoFillOtherDetails() {
        const prev = this.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyEntity) return;
        const gyn = prev.gynaecologyEntity;
        this.micturition.set(gyn.micturition || []);
        this.micturitionComments.set(gyn.micturitionComments || "");
        this.bowels.set(gyn.bowels || null);
        this.bowelsComments.set(gyn.bowelsComments || "");
        this.recentWeightChange.set(gyn.weightChanges || "");
        this.recentWeightChangeComments.set(gyn.weightChangeComments || "");
        this.coitalHistory.set(gyn.coitalHistory || "");
    }

    autoFillAll() {
        this.autoFillHOPI();
        this.autoFillCervicalScreening();
        this.autoFillMenstrualDetails();
        this.autoFillOtherDetails();
    }

    clearHOPI() {
        this.complaints.set("");
        this.doctorPrivateNotes.set("");
    }

    clearCervicalScreening() {
        this.cervicalScreeningDone.set(null);
        this.cervicalScreeningType.set(null);
        this.cervicalScreeningLastDate.set("");
        this.cervicalScreeningResult.set(null);
        this.cervicalScreeningComments.set("");
    }

    clearMenstrualDetails() {
        this.menstrualStatus.set(null);
        this.lmp.set("");
        this.menopauseAttainedYear.set("");
        this.para.set("");
        this.contraception.set(null);
        this.menstrualPattern.set(null);
        this.menarcheAge.set("");
        this.flow.set(null);
        this.cycleLength.set("");
        this.bleedingDuration.set("");
        this.painWithPeriods.set(null);
        this.durationOfPain.set([]);
        this.interMenstrualBleeding.set("");
        this.postCoitalBleeding.set("");
        this.menstrualComments.set("");
    }

    clearOtherDetails() {
        this.micturition.set([]);
        this.micturitionComments.set("");
        this.bowels.set(null);
        this.bowelsComments.set("");
        this.recentWeightChange.set("");
        this.recentWeightChangeComments.set("");
        this.coitalHistory.set("");
    }

    clearAll() {
        this.clearHOPI();
        this.clearCervicalScreening();
        this.clearMenstrualDetails();
        this.clearOtherDetails();
    }
    //endregion

    //region Payload Builders
    getUpsertPayload() {
        const payload = {
            visitHeaderReq: this.getVisitHeaderPayload(),
            gynaecologyReq: this.getGynaecologyPayload(),
            examinationReq: this.getExaminationPayload(),
            // prescriptionReqList combines standard and current medication entries
            prescriptionReqList: this.parentStore.prescriptionReqListPayload,
            investigationReqList: this.parentStore.investigationReqListPayload,
            diagnosisReqList: this.parentStore.diagnosisReqListPayload,
            diagnosisFollowUpReqList: this.parentStore.diagnosisFollowUpReqListPayload,
            medicalHistoryReqs: this.getMedicalHistoryReqsPayload(),
        };
        logger.debug("Upsert Payload generated. parentVisitId:", payload.visitHeaderReq.parentVisitId);
        return payload;
    }

    private getVisitHeaderPayload() {
        // Extract branchId - handle number, string, and object cases
        let branchId: number | null = null;
        const branchValue = this.branch.value;

        if (branchValue) {
            if (typeof branchValue === 'number') {
                branchId = branchValue;
            } else if (typeof branchValue === 'string') {
                const parsed = parseInt(branchValue);
                branchId = !isNaN(parsed) ? parsed : null;
            } else if (typeof branchValue === 'object' && 'branchId' in branchValue) {
                const objBranchId = (branchValue as any).branchId;
                // Handle branchId as string or number
                if (typeof objBranchId === 'number') {
                    branchId = objBranchId;
                } else if (typeof objBranchId === 'string') {
                    const parsed = parseInt(objBranchId);
                    branchId = !isNaN(parsed) ? parsed : null;
                }
            }
        }

        const apptId: string | null = this.parentStore.visitApptStore.optApptDetails?.apptId || null;
        const completeAppt: boolean | null = apptId ? this.parentStore.visitApptStore.completeApptOnSave : null;

        return VisitHeaderReqSchema.parse({
            visitHeaderId: this.parentStore.visitHeaderId || null,
            branchId: branchId,
            patientId: this.parentStore.currentPatientId,
            apptId: apptId,
            completeAppt: completeAppt,
            seenBy: !Number.isNaN(parseInt(this.seenBy.value)) ? parseInt(this.seenBy.value) : null,
            consultationMode: this.consultationMode.value,
            visitType: "Gynae",
            // For Follow-up or Triage visits, this comes from the URL (?visitCategory=xxx)
            visitCategory: this.visitCategory.value,
            visitDate: this.visitDate.value ? dayjs(this.visitDate.value).format("YYYY-MM-DD") : undefined,
            visitTime: this.visitTime.value,
            // currentVisitId is populated only if we're EDITING an existing visit record
            visitId: this.parentStore.currentVisitId || null,
            // parentVisitId comes from the URL when a user clicks "Follow-up" or "Triage" on a specific previous visit in the table. 
            // In Edit mode, it is populated from the GET response (data.visitHeaderEntity.parentVisitId) of the specific visit being edited.
            // The API expects this ID to link the newly created/edited visit to its history sequence. Defaults to 0 for brand new visits.
            parentVisitId: this.parentStore.parentVisitId || 0,
            advice: this.parentStore.advice.value,
            followUpDate: this.parentStore.followUpDate.value ? dayjs(this.parentStore.followUpDate.value).format("YYYY-MM-DD") : undefined,
            doctorPrivateNotes: this.doctorPrivateNotes.value,
            followUpMode: this.parentStore.nextVisitMode.value,
            followUpInstructions: this.parentStore.instructionsForNextVisit.value,
            followUpUnit: this.parentStore.followUpUnit.value,
            followUpValue: parseInt(this.parentStore.followUpValue.value) || null
        });
    }

    private getGynaecologyPayload() {
        return GynaecologyReqSchema.parse({
            gyneVisitId: this.parentStore.gyneVisitId || null,
            visitId: this.parentStore.currentVisitId || null,
            patientId: this.parentStore.currentPatientId,
            presentComplaints: this.complaints.value,
            menstrualStatus: this.menstrualStatus.value,
            cervicalScreeningDone: this.cervicalScreeningDone.value,
            cervicalScreeningType: this.cervicalScreeningType.value,
            cervicalScreeningDate: this.cervicalScreeningLastDate.value || undefined,
            cervicalScreeningResult: this.cervicalScreeningResult.value,
            cervicalScreeningComments: this.cervicalScreeningComments.value,
            lmp: (() => {
                const val = this.lmp.value;
                if (!val) return undefined;
                const d = dayjs(val, "DD/MM/YYYY", true);
                if (d.isValid()) return d.format("YYYY-MM-DD");
                // Check if already valid ISO
                const iso = dayjs(val);
                if (iso.isValid()) return iso.format("YYYY-MM-DD");
                return undefined;
            })(),
            menopauseAttainedYear: this.menopauseAttainedYear.value || undefined,
            para: this.para.value ? parseInt(this.para.value) : undefined,
            contraception: this.contraception.value,
            menstrualPattern: this.menstrualPattern.value,
            menarche: this.menarcheAge.value ? parseInt(this.menarcheAge.value) : undefined,
            flow: this.flow.value,
            cycleLength: this.cycleLength.value || undefined,
            bleedingDuration: this.bleedingDuration.value || undefined,
            painWithPeriods: this.painWithPeriods.value,
            painDuration: this.durationOfPain.value || undefined,
            interMenstrualSpotting: this.interMenstrualBleeding.value ? this.interMenstrualBleeding.value === "yes" : null,
            postcoitalBleeding: this.postCoitalBleeding.value ? this.postCoitalBleeding.value === "yes" : null,
            menstrualComments: this.menstrualComments.value,
            coitalHistory: this.coitalHistory.value,
            micturition: this.micturition.value || undefined,
            bowels: this.bowels.value,
            weightChanges: this.recentWeightChange.value,
            micturitionComments: this.micturitionComments.value,
            bowelsComments: this.bowelsComments.value,
            weightChangeComments: this.recentWeightChangeComments.value
        });
    }

    private getExaminationPayload() {
        return ExaminationReqSchema.parse({
            visitExaminationId: this.parentStore.visitExaminationId || null,
            visitId: this.parentStore.currentVisitId || null,
            visitType: "Gynae",
            patientId: this.parentStore.currentPatientId,
            height: this.height.value ? parseFloat(this.height.value) : undefined,
            weight: this.weight.value ? parseFloat(this.weight.value) : undefined,
            bmi: this.bmi.value ? parseFloat(this.bmi.value) : undefined,
            pulse: this.pulse.value ? parseInt(this.pulse.value) : undefined,
            bpSystolic: this.bpSystolic.value ? parseInt(this.bpSystolic.value) : undefined,
            bpDiastolic: this.bpDiastolic.value ? parseInt(this.bpDiastolic.value) : undefined,
            pallor: this.pallor.value || null,
            tyroid: this.goiter.value || null,
            cvs: this.cvs.value || null,
            breasts: this.breasts.value || null,
            respiratorySystem: this.rs.value || null,
            perAbdomen: this.pa.value || null,
            vaginaVulva: this.veVV.value || null,
            cervix: this.cervix.value || null,
            uterus: this.uterus.value || null,
            adnexa: this.adnexa.value || null
        });
    }

    private getMedicalHistoryReqsPayload(): PatientMedHistoryUpsertReq[] {
        const commonParams = {
            patientId: this.parentStore.currentPatientId,
            visitType: VisitInternalCategory.GYNAE.value,
            pregnancyEpisodeId: null,
            doctorId: this.parentStore.sessionStore.adminUser.userId,
        };

        const buildReq = (store: SharedMedicalHistoryStore, visitId: string | null): PatientMedHistoryUpsertReq => ({
            ...commonParams,
            visitId: visitId,
            visitCategory: VisitInternalCategory.GYNAE.value,
            category: store.category.value,
            items: store.getUpsertItems(),
        });

        const visitScopedVisitId = this.parentStore.currentVisitId?.toString() || null;

        return [
            buildReq(this.parentStore.medicalHistoryStore.pastMedicalHistoryStore, visitScopedVisitId),
            buildReq(this.parentStore.medicalHistoryStore.surgicalHistoryStore, visitScopedVisitId),
            buildReq(this.parentStore.medicalHistoryStore.familyHistoryStore, visitScopedVisitId),
            buildReq(this.parentStore.medicalHistoryStore.personalHistoryStore, visitScopedVisitId),
            buildReq(this.parentStore.medicalHistoryStore.drugAllergiesStore, visitScopedVisitId),
        ];
    }
    //endregion

    get stateForChanges(): Record<string, any> {
        return {
            ...this.form.getValues(),
            advice: this.parentStore.advice.value,
            diagnosisRows: this.parentStore.diagnosisRows,
            followUpDate: this.parentStore.followUpDate.value,
            prescriptionsList: this.parentStore.prescriptionStore.getPrescriptionsForAPI()
        };
    }
}
