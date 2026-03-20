
import { makeObservable, observable, action, runInAction, reaction } from "mobx";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import dayjs from "dayjs";
import * as GynacValidators from "@/domain/validation/gynac-validations";
import type { ExaminationReq, GynaecologyReq } from "../../../api/index/gynac-model-schema";
export class GynecologyStore {
    form = new FieldsController();
    //region Obstetric History Fields
    menstrualStatus!: FieldState<string | null>;
    menopauseAttainedYear!: FieldState<string>;
    lmp!: FieldState<string>;
    para!: FieldState<string>;
    contraception!: FieldState<string | null>;
    cervicalScreeningDone!: FieldState<string | null>;
    cervicalScreeningType!: FieldState<string | null>;
    cervicalScreeningLastDate!: FieldState<Date | null>;
    cervicalScreeningResult!: FieldState<string | null>;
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
    //endregion
    //region Presenting Complaints Additional Fields
    micturition!: FieldState<string | null>;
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

    //region Entity IDs
    gyneVisitId: number = 0;
    visitExaminationId: number = 0;
    //endregion


    constructor() {
        makeObservable(this, {
            gyneVisitId: observable,
            visitExaminationId: observable,
        });
        this.initGyneFields();
        this.setupGyneReactions();
    }

    // To be overridden by subclass
    get isEdit(): boolean {
        return false;
    }

    //region Field Initialization
    initGyneFields() {
        // Obstetric History
        this.menstrualStatus = this.form.field<string | null>("menstrualStatus", null);
        this.menopauseAttainedYear = this.form.field<string>("menopauseAttainedYear", "", {
            validator: GynacValidators.buildMenopauseYearValidator({ isRequired: () => this.menstrualStatus.value === "Post Menarche" })
        });

        this.lmp = this.form.field<string>("lmp", "", {
            validator: (value) => {
                if (this.isEdit) return null;

                return GynacValidators.buildLmpValidator({
                    isRequired: () => this.menstrualStatus.value === "Reproductive"
                })(value);
            }
        });
        this.para = this.form.field<string>("para", "", {
            validator: GynacValidators.buildParaValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.contraception = this.form.field<string | null>("contraception", null, {
            validator: GynacValidators.buildContraceptionValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });

        this.cervicalScreeningDone = this.form.field<string | null>("cervicalScreeningDone", null);
        this.cervicalScreeningType = this.form.field<string | null>("cervicalScreeningType", null, {
            validator: GynacValidators.buildCervicalScreeningTypeValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
        });
        this.cervicalScreeningLastDate = this.form.field<Date | null>("cervicalScreeningLastDate", null, {
            validator: GynacValidators.buildCervicalScreeningLastDateValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
        });
        this.cervicalScreeningResult = this.form.field<string | null>("cervicalScreeningResult", null, {
            validator: GynacValidators.buildCervicalScreeningResultValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
        });
        this.previousSmear = this.form.field<string>("previousSmear", "");
        this.menstrualCycles = this.form.field<string>("menstrualCycles", "");

        // Menstrual Pattern
        this.menstrualPattern = this.form.field<string | null>("menstrualPattern", null, {
            validator: GynacValidators.buildMenstrualPatternValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.menarcheAge = this.form.field<string>("menarcheAge", "", {
            validator: GynacValidators.buildMenarcheAgeValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.flow = this.form.field<string | null>("flow", null, {
            validator: GynacValidators.buildFlowValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.cycleLength = this.form.field<string>("cycleLength", "", {
            validator: GynacValidators.buildCycleLengthValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.bleedingDuration = this.form.field<string>("bleedingDuration", "", {
            validator: GynacValidators.buildBleedingDurationValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.painWithPeriods = this.form.field<string | null>("painWithPeriods", null, {
            validator: GynacValidators.buildPainWithPeriodsValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
        });
        this.durationOfPain = this.form.field<string[]>("durationOfPain", []);
        this.interMenstrualBleeding = this.form.field<string | null>("interMenstrualBleeding", "");
        this.postCoitalBleeding = this.form.field<string | null>("postCoitalBleeding", "");

        // Presenting Complaints Additional
        this.micturition = this.form.field<string | null>("micturition", null);
        this.micturitionComments = this.form.field<string>("micturitionComments", "");
        this.bowels = this.form.field<string | null>("bowels", null);
        this.bowelsComments = this.form.field<string>("bowelsComments", "");
        this.complaints = this.form.field<string>("complaints", "", { validator: GynacValidators.buildComplaintsValidator() });
        this.recentWeightChange = this.form.field<string | null>("recentWeightChange", "");
        this.recentWeightChangeComments = this.form.field<string>("recentWeightChangeComments", "");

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
    //endregion


    //region MobX Reactions
    setupGyneReactions() {
        this.setupBmiCalculation();
        this.setupMenstrualReset();
        this.setupScreeningReset();
    }

    private setupMenstrualReset() {
        reaction(
            () => this.menstrualStatus.value,
            (status) => {
                runInAction(() => {
                    if (status !== "Reproductive") {
                        this.lmp.set("");
                    }
                    if (status !== "Post Menarche") {
                        this.menopauseAttainedYear.set("");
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
                if (done !== "yes") {
                    runInAction(() => {
                        this.cervicalScreeningType.set(null);
                        this.cervicalScreeningLastDate.set(null);
                        this.cervicalScreeningResult.set(null);
                    });
                }
            }
        );
    }
    private setupBmiCalculation() {
        reaction(
            () => ({
                weight: this.weight.value,
                height: this.height.value
            }),
            ({ weight, height }) => {
                const w = parseFloat(weight || "");
                const h = parseFloat(height || "");

                if (!isNaN(w) && !isNaN(h) && h > 0) {
                    const bmiValue = w / Math.pow(h / 100, 2);
                    this.bmi.value = bmiValue.toFixed(1);
                } else {
                    this.bmi.value = "";
                }
            }
        );
    }
    //endregion

    //region Calculations
    calculateBmi() {
        const h = parseFloat(this.height.value);
        const w = parseFloat(this.weight.value);
        if (h > 0 && w > 0) {
            const heightInMeters = h / 100;
            const bmiValue = w / (heightInMeters * heightInMeters);
            this.bmi.value = bmiValue.toFixed(1);
        } else {
            this.bmi.value = "";
        }
    }
    //endregion

    //region API Payload Getters (Base)
    get examinationReqPayloadBase(): Omit<ExaminationReq, 'visitId' | 'visitType' | 'patientId'> {
        return {
            visitExaminationId: this.visitExaminationId || 0,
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
        };
    }

    get gynaecologyReqPayloadBase(): Omit<GynaecologyReq, 'visitId' | 'patientId'> {
        return {
            gyneVisitId: this.gyneVisitId || 0,
            presentComplaints: this.complaints.value,
            menstrualStatus: this.menstrualStatus.value,
            cervicalScreeningDone: this.cervicalScreeningDone.value,
            cervicalScreeningType: this.cervicalScreeningType.value,
            cervicalScreeningDate: this.cervicalScreeningLastDate.value ? this.cervicalScreeningLastDate.value.toISOString().split('T')[0] : undefined,
            cervicalScreeningResult: this.cervicalScreeningResult.value,

            // Ensure LMP is YYYY/MM/DD if value exists
            lmp: this.lmp.value ?
                (dayjs(this.lmp.value).isValid() ? dayjs(this.lmp.value).format('YYYY/MM/DD') : this.lmp.value)
                : undefined,

            // Strict Number conversion or undefined
            para: this.para.value ? parseInt(this.para.value) : undefined,

            contraception: this.contraception.value,
            menstrualPattern: this.menstrualPattern.value,

            menarche: this.menarcheAge.value ? parseInt(this.menarcheAge.value) : undefined,
            flow: this.flow.value,
            cycleLength: this.cycleLength.value || undefined,
            bleedingDuration: this.bleedingDuration.value ? parseInt(this.bleedingDuration.value) : undefined,
            painWithPeriods: this.painWithPeriods.value,

            // Derive painDuration from durationOfPain array length, or undefined if empty
            painDuration: this.durationOfPain.value.length > 0 ? this.durationOfPain.value.length : undefined,
            interMenstrualSpotting: this.interMenstrualBleeding.value ? this.interMenstrualBleeding.value === "yes" : null,
            postcoitalBleeding: this.postCoitalBleeding.value ? this.postCoitalBleeding.value === "yes" : null,
            micturition: this.micturition.value,
            bowels: this.bowels.value,
            weightChanges: this.recentWeightChange.value,
            micturitionComments: this.micturitionComments.value,
            bowelsComments: this.bowelsComments.value,
            weightChangeComments: this.recentWeightChangeComments.value
        };
    }
    //endregion

}
