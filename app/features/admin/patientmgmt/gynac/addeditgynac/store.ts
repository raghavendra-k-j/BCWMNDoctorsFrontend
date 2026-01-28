import {
  makeObservable,
  observable,
  runInAction,
  computed,
  action,
  reaction
} from "mobx";
import dayjs from "dayjs";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import { toast } from "sonner";
import type { VisitItem } from "../store";
import { VisitStorage } from "../store";
import { GynacService } from "../api/services";
import type { ExaminationReq, GynaecologyReq, VisitHeaderReq, PrescriptionReq, InvestigationReq, DiagnosisReq, DiagnosisFollowUpReq, MedicalHistoryData } from "../api/model-schema";
import type { MedicalHistoryDataPayload } from "../gynac-medical-history-context";

import {
  buildSeenByValidator,
  buildHeightValidator,
  buildWeightValidator,
  buildPulseValidator,
  buildBpSystolicValidator,
  buildBpDiastolicValidator,
  buildComplaintsValidator,
  buildRisksValidator,
  buildDoctorNotesValidator,
  buildTestsValidator,
  buildScansValidator,
  buildPrescriptionsValidator,
  buildInstructionsValidator,
  buildAmountToCollectValidator,
  buildVevvValidator,
  buildCervixValidator,
  buildUterusValidator,
  buildAdnexaValidator,
  buildImpressionValidator,
  buildLmpValidator,
  buildParaValidator,
  buildContraceptionValidator,
  buildMenstrualPatternValidator,
  buildMenarcheAgeValidator,
  buildFlowValidator,
  buildCycleLengthValidator,
  buildBleedingDurationValidator,
  buildPainWithPeriodsValidator,
  buildMenopauseYearValidator,
  buildCervicalScreeningTypeValidator,
  buildCervicalScreeningLastDateValidator,
  buildCervicalScreeningResultValidator,
  buildFollowUpDateValidator,
  buildNumberOfDaysValidator
} from "@/domain/validation/gynac-validations";
import type { SessionStore } from "@/features/session/store";
import type { Branch } from "@/domain/branch-management/models/branch";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import { PrescriptionStore } from "../presciption/prescription-store";
import type { PrescriptionData } from "../presciption/prescription-store";
import { AppointmentDetailsStore } from "../apptdetails/store";

export interface DiagnosisRow {
  id: string;
  diagnosis: string;
  icd: string;
  status: 'CLINICAL' | 'CONFIRMED';
  plan: string;
  notes: string;
  newPlan?: string;
  newNotes?: string;
  newStatus?: 'CLINICAL' | 'CONFIRMED';
  action?: string;
}

export class GynacAddStore {
  form = new FieldsController();
  sessionStore: SessionStore;

  // Visit Details
  visitType!: FieldState<string>;
  visitNumber!: FieldState<string>;
  visitDate!: FieldState<Date | null>;
  visitTime!: FieldState<string>;
  seenBy!: FieldState<string>;
  consultationMode!: FieldState<string | null>;
  visitCategory!: FieldState<string | null>;
  branch!: FieldState<number | null>;
  doctorPrivateNotes!: FieldState<string>;


  // Obstetric History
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

  // Menstrual Pattern
  menstrualPattern!: FieldState<string | null>;
  menarcheAge!: FieldState<string>;
  flow!: FieldState<string | null>;
  cycleLength!: FieldState<string>;
  bleedingDuration!: FieldState<string>;
  painWithPeriods!: FieldState<string | null>;
  durationOfPain!: FieldState<string[]>;
  interMenstrualBleeding!: FieldState<string | null>;
  postCoitalBleeding!: FieldState<string | null>;

  // Presenting Complaints Additional
  micturition!: FieldState<string | null>;
  micturitionComments!: FieldState<string>;
  bowels!: FieldState<string | null>;
  bowelsComments!: FieldState<string>;
  complaints!: FieldState<string>;
  recentWeightChange!: FieldState<string | null>;
  recentWeightChangeComments!: FieldState<string>;

  // Physical Examinations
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

  // VE
  veVV!: FieldState<string>;
  cervix!: FieldState<string>;
  uterus!: FieldState<string>;
  adnexa!: FieldState<string>;

  // Clinical Assessment
  impression!: FieldState<string>;
  risks!: FieldState<string>;
  doctorNotes!: FieldState<string>;
  doctorName!: FieldState<string>;

  // Investigations
  labTest!: FieldState<string>;
  scans!: FieldState<string>;
  advice!: FieldState<string>;
  followUpDate!: FieldState<Date | null>;
  amountToCollect!: FieldState<string>;
  prescriptionStore: PrescriptionStore;
  appointmentDetailsStore: AppointmentDetailsStore;

  // Follow-up & Billing
  nextVisitDate!: FieldState<Date | null>;
  nextVisitMode!: FieldState<string | null>;
  followUpOption!: FieldState<string>;
  numberOfDays!: FieldState<string>;
  instructionsForNextVisit!: FieldState<string>;

  // Diagnosis
  diagnosisRows: DiagnosisRow[] = [];
  activeDiagnoses: DiagnosisRow[] = [];
  previousDiagnoses: DiagnosisRow[] = [];

  // State Management
  submitState: DataState<void> = DataState.init();
  initDataLoadState: DataState<void> = DataState.init();
  editData: VisitItem | null = null;

  // Medical History Data
  medicalHistoryDataList: MedicalHistoryDataPayload[] = [];

  // Entity IDs for Update Operations
  private visitHeaderId: number = 0;
  private visitExaminationId: number = 0;
  private gyneVisitId: number = 0;
  private diagnosisEntityIds: Map<string, number> = new Map(); // diagnosis row id -> visitDiagnosisId
  private diagnosisFollowupIds: Map<string, number> = new Map(); // active diagnosis row id -> diagnosisFollowupId
  private prescriptionIds: Map<number, number> = new Map(); // prescription row index -> prescriptionId
  private investigationIds: Map<number, number> = new Map(); // investigation row index -> investigationId

  // Branch Options
  branchOptions: Branch[] = [];

  // Unsaved Changes Tracking
  private initialFormState: Record<string, any> = {};
  hasFormBeenTouched = false;

  constructor(sessionStore: SessionStore) {
    this.sessionStore = sessionStore;
    this.prescriptionStore = new PrescriptionStore();
    this.appointmentDetailsStore = new AppointmentDetailsStore();
    makeObservable(this, {
      submitState: observable.ref,
      initDataLoadState: observable.ref,
      editData: observable,
      hasFormBeenTouched: observable,
      hasUnsavedChanges: computed,
      markAsSaved: action,
      markAsTouched: action,
      loadAppointmentDetails: action,
      diagnosisRows: observable,
      addDiagnosisRow: action,
      removeDiagnosisRow: action,
      updateDiagnosisRow: action,
      clearAllDiagnoses: action,
      activeDiagnoses: observable,
      saveDiagnoses: action,
      updateActiveDiagnosisRow: action,
      medicalHistoryDataList: observable,
      setMedicalHistoryData: action,
      clearMedicalHistoryData: action,
      previousDiagnoses: observable,
      currentVisitId: observable,
      previousVisitData: observable.ref
    });
    this.initFormSchema();
    this.setupChangeTracking();
    this.setupBmiCalculation();
    this.setupFollowUpDateCalculation();
    this.setupScreeningReset();
    this.setupMenstrualReset();
    this.loadBranchOptions();
  }

  private setupMenstrualReset() {
    reaction(
      () => this.menstrualStatus.value,
      (status) => {
        runInAction(() => {
          if (status !== "Reproductive") {
            this.lmp.set("");
          }
          if (status !== "post Menarche") {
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

  private setupChangeTracking() {
    reaction(
      () => this.getFormState(),
      () => {
        if (!this.hasFormBeenTouched && !this.submitState.isLoading) {
          this.markAsTouched();
        }
      }
    );
  }

  get hasUnsavedChanges(): boolean {
    if (!this.hasFormBeenTouched) {
      return false;
    }

    if (this.submitState.isLoading) {
      return false;
    }

    const currentState = this.getFormState();
    return Object.keys(currentState).some((key) => {
      const current = currentState[key];
      const initial = this.initialFormState[key];

      if (current instanceof Date && initial instanceof Date) {
        return current.getTime() !== initial.getTime();
      }

      return current !== initial;
    });
  }

  private getFormState(): Record<string, any> {
    return {
      visitNumber: this.visitType.value,
      visitDate: this.visitDate.value,
      seenBy: this.seenBy.value,
      weight: this.weight.value,
      bpSystolic: this.bpSystolic.value,
      bpDiastolic: this.bpDiastolic.value,
      pulse: this.pulse.value,
      complaints: this.complaints.value,
      risks: this.risks.value,
      doctorNotes: this.doctorNotes.value,
      scans: this.scans.value,
      advice: this.advice.value,
      diagnosisRows: this.diagnosisRows,
      nextVisitDate: this.nextVisitDate.value,
      amountToCollect: this.amountToCollect.value,
      lmp: this.lmp.value,
      para: this.para.value,
      contraception: this.contraception.value,
      previousSmear: this.previousSmear.value,
      menstrualCycles: this.menstrualCycles.value,
      micturition: this.micturition.value,
      bowels: this.bowels.value,
      height: this.height.value,
      bmi: this.bmi.value,
      pallor: this.pallor.value,
      goiter: this.goiter.value,
      cvs: this.cvs.value,
      breasts: this.breasts.value,
      rs: this.rs.value,
      pa: this.pa.value,
      veVV: this.veVV.value,
      cervix: this.cervix.value,
      uterus: this.uterus.value,
      adnexa: this.adnexa.value,
      impression: this.impression.value,
      labTest: this.labTest.value,
      visitTime: this.visitTime.value,
      consultationMode: this.consultationMode.value,
      visitCategory: this.visitCategory.value,
      recentWeightChange: this.recentWeightChange.value,
      recentWeightChangeComments: this.recentWeightChangeComments.value,
      menstrualStatus: this.menstrualStatus.value,
      menopauseAttainedYear: this.menopauseAttainedYear.value,
      cervicalScreeningDone: this.cervicalScreeningDone.value,
      cervicalScreeningType: this.cervicalScreeningType.value,
      cervicalScreeningLastDate: this.cervicalScreeningLastDate.value,
      cervicalScreeningResult: this.cervicalScreeningResult.value,
      // followUpDate: this.nextVisitDate.value
      followUpDate: this.followUpDate.value,
      prescriptionsList: this.prescriptionStore.getPrescriptionsForAPI()
    };
  }

  private saveInitialFormState() {
    const state = this.getFormState();
    this.initialFormState = {
      ...state,
      visitDate: state.visitDate ? new Date(state.visitDate) : null,
      nextVisitDate: state.nextVisitDate ? new Date(state.nextVisitDate) : null,
      followUpDate: state.followUpDate ? new Date(state.followUpDate) : null
    };
    this.hasFormBeenTouched = false;
  }

  markAsTouched() {
    this.hasFormBeenTouched = true;
  }

  markAsSaved() {
    this.hasFormBeenTouched = false;
    this.saveInitialFormState();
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

  private setupFollowUpDateCalculation() {
    // Reset fields when the follow-up option changes
    reaction(
      () => this.followUpOption.value,
      () => {
        runInAction(() => {
          this.numberOfDays.value = "";
          this.followUpDate.value = null;
        });
      }
    );

    // Calculate follow-up date for "days" or "weeks" options
    reaction(
      () => ({
        option: this.followUpOption.value,
        num: this.numberOfDays.value,
        visitDate: this.visitDate.value
      }),
      ({ option, num, visitDate }) => {
        if (option === "days" || option === "weeks") {
          const n = parseInt(num);
          if (visitDate && !isNaN(n) && n > 0) {
            const date = new Date(visitDate);
            if (option === "days") {
              date.setDate(date.getDate() + n);
            } else {
              date.setDate(date.getDate() + n * 7);
            }
            runInAction(() => {
              this.followUpDate.value = date;
            });
          } else {
            runInAction(() => {
              this.followUpDate.value = null;
            });
          }
        }
      }
    );
  }



  initFormSchema() {
    // Visit Details
    this.visitType = this.form.field<string>("visitType", "");
    this.visitNumber = this.form.field<string>("visitNumber", "");
    this.visitDate = this.form.field<Date | null>("visitDate", new Date());
    this.visitTime = this.form.field<string>("visitTime", dayjs().format("HH:mm"));
    const defaultSeenBy = this.sessionStore.isLoggedIn ? this.sessionStore.currentUser.fullName : "";
    this.seenBy = this.form.field<string>("seenBy", defaultSeenBy, {
      validator: buildSeenByValidator({ isRequired: () => !this.isEdit })
    });
    this.consultationMode = this.form.field<string | null>("consultationMode", "");
    this.visitCategory = this.form.field<string | null>("visitCategory", "Normal");
    this.branch = this.form.field<number | null>("branch", null);
    this.doctorPrivateNotes = this.form.field<string>("doctorPrivateNotes", "");


    // Obstetric History
    this.menstrualStatus = this.form.field<string | null>("menstrualStatus", null);
    this.menopauseAttainedYear = this.form.field<string>("menopauseAttainedYear", "", {
      validator: buildMenopauseYearValidator({ isRequired: () => this.menstrualStatus.value === "post Menarche" })
    });
    this.lmp = this.form.field<string>("lmp", "", {
      validator: (value) => {
        if (this.isEdit) return null;
        return buildLmpValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" })(value);
      }
    });
    this.para = this.form.field<string>("para", "", {
      validator: buildParaValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.contraception = this.form.field<string | null>("contraception", null, {
      validator: buildContraceptionValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.cervicalScreeningDone = this.form.field<string | null>("cervicalScreeningDone", null);
    this.cervicalScreeningType = this.form.field<string | null>("cervicalScreeningType", null, {
      validator: buildCervicalScreeningTypeValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
    });
    this.cervicalScreeningLastDate = this.form.field<Date | null>("cervicalScreeningLastDate", null, {
      validator: buildCervicalScreeningLastDateValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
    });
    this.cervicalScreeningResult = this.form.field<string | null>("cervicalScreeningResult", null, {
      validator: buildCervicalScreeningResultValidator({ isRequired: () => this.cervicalScreeningDone.value === "yes" })
    });
    this.previousSmear = this.form.field<string>("previousSmear", "");
    this.menstrualCycles = this.form.field<string>("menstrualCycles", "");

    // Menstrual Pattern
    this.menstrualPattern = this.form.field<string | null>("menstrualPattern", null, {
      validator: buildMenstrualPatternValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.menarcheAge = this.form.field<string>("menarcheAge", "", {
      validator: buildMenarcheAgeValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.flow = this.form.field<string | null>("flow", null, {
      validator: buildFlowValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.cycleLength = this.form.field<string>("cycleLength", "", {
      validator: buildCycleLengthValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.bleedingDuration = this.form.field<string>("bleedingDuration", "", {
      validator: buildBleedingDurationValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.painWithPeriods = this.form.field<string | null>("painWithPeriods", null, {
      validator: buildPainWithPeriodsValidator({ isRequired: () => this.menstrualStatus.value === "Reproductive" || this.menstrualStatus.value === "post Menarche" })
    });
    this.durationOfPain = this.form.field<string[]>("durationOfPain", []);
    this.interMenstrualBleeding = this.form.field<string | null>("interMenstrualBleeding", "no");
    this.postCoitalBleeding = this.form.field<string | null>("postCoitalBleeding", "no");

    // Presenting Complaints Additional
    this.micturition = this.form.field<string | null>("micturition", null);
    this.micturitionComments = this.form.field<string>("micturitionComments", "");
    this.bowels = this.form.field<string | null>("bowels", null);
    this.bowelsComments = this.form.field<string>("bowelsComments", "");
    this.complaints = this.form.field<string>("complaints", "", { validator: buildComplaintsValidator() });
    this.recentWeightChange = this.form.field<string | null>("recentWeightChange", "");
    this.recentWeightChangeComments = this.form.field<string>("recentWeightChangeComments", "");

    // Physical Examinations
    this.height = this.form.field<string>("height", "", { validator: buildHeightValidator() });
    this.weight = this.form.field<string>("weight", "", { validator: buildWeightValidator() });
    this.bmi = this.form.field<string>("bmi", "");
    this.pallor = this.form.field<string>("pallor", "");
    this.goiter = this.form.field<string>("goiter", "");
    this.pulse = this.form.field<string>("pulse", "", { validator: buildPulseValidator() });
    this.bpSystolic = this.form.field<string>("bpSystolic", "", { validator: buildBpSystolicValidator() });
    this.bpDiastolic = this.form.field<string>("bpDiastolic", "", { validator: buildBpDiastolicValidator() });
    this.cvs = this.form.field<string>("cvs", "");
    this.breasts = this.form.field<string>("breasts", "");
    this.rs = this.form.field<string>("rs", "");
    this.pa = this.form.field<string>("pa", "");

    // VE
    this.veVV = this.form.field<string>("veVV", "", { validator: buildVevvValidator() });
    this.cervix = this.form.field<string>("cervix", "", { validator: buildCervixValidator() });
    this.uterus = this.form.field<string>("uterus", "", { validator: buildUterusValidator() });
    this.adnexa = this.form.field<string>("adnexa", "", { validator: buildAdnexaValidator() });

    // Clinical Assessment
    this.impression = this.form.field<string>("impression", "", { validator: buildImpressionValidator() });
    this.risks = this.form.field<string>("risks", "", { validator: buildRisksValidator() });
    this.risks = this.form.field<string>("risks", "", { validator: buildRisksValidator() });
    this.doctorNotes = this.form.field<string>("doctorNotes", "", { validator: buildDoctorNotesValidator() });
    this.doctorName = this.form.field<string>("doctorName", "");

    // Investigations
    this.labTest = this.form.field<string>("labTest", "", { validator: buildTestsValidator() });
    this.scans = this.form.field<string>("scans", "", { validator: buildScansValidator() });
    this.advice = this.form.field<string>("advice", "", { validator: buildPrescriptionsValidator() });
    this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
      validator: buildFollowUpDateValidator({
        isRequired: () => this.followUpOption.value === "specificDate",
        getVisitDate: () => this.visitDate.value
      })
    });
    this.amountToCollect = this.form.field<string>("amountToCollect", "", { validator: buildAmountToCollectValidator() });

    // Follow-up & Billing
    this.nextVisitDate = this.form.field<Date | null>("nextVisitDate", null);
    this.nextVisitMode = this.form.field<string | null>("nextVisitMode", "in_person");
    this.followUpOption = this.form.field<string>("followUpOption", "none");
    this.numberOfDays = this.form.field<string>("numberOfDays", "", {
      validator: buildNumberOfDaysValidator({
        isRequired: () => this.followUpOption.value === "days" || this.followUpOption.value === "weeks"
      })
    });
    this.instructionsForNextVisit = this.form.field<string>("instructionsForNextVisit", "", { validator: buildInstructionsValidator() });
  }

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

  calculateFollowUpDate() {
    const option = this.followUpOption.value;
    const num = parseInt(this.numberOfDays.value);
    const visitDate = this.visitDate.value;

    if (!visitDate) return;

    if (option === "days" && num > 0) {
      this.followUpDate.value = dayjs(visitDate).add(num, "day").toDate();
    } else if (option === "weeks" && num > 0) {
      this.followUpDate.value = dayjs(visitDate).add(num, "week").toDate();
    } else if (option === "none") {
      this.followUpDate.value = null;
      this.numberOfDays.value = "";
      this.nextVisitMode.set(null);
    } else {
      if (!this.nextVisitMode.value) {
        this.nextVisitMode.set("in_person");
      }
    }

    if (option === "specificDate") {
      // Do nothing, user sets manually
    }
  }

  addDiagnosisRow(diagnosis = "", icd = "") {
    this.diagnosisRows.push({
      id: crypto.randomUUID(),
      diagnosis,
      icd,
      status: 'CLINICAL',
      plan: "",
      notes: ""
    });
  }

  removeDiagnosisRow(id: string) {
    this.diagnosisRows = this.diagnosisRows.filter(r => r.id !== id);
  }

  updateDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
    const row = this.diagnosisRows.find(r => r.id === id);
    if (row) {
      if (field === 'status' && (value !== 'CLINICAL' && value !== 'CONFIRMED')) return;
      (row as any)[field] = value;
    }
  }

  clearAllDiagnoses() {
    this.diagnosisRows = [];
  }

  saveDiagnoses() {
    // 1. Move 'resolved' or 'ruled_out' diagnoses to previous
    const toArchive = this.activeDiagnoses.filter(
      r => r.action === 'resolved' || r.action === 'ruled_out'
    );
    const toKeep = this.activeDiagnoses.filter(
      r => r.action !== 'resolved' && r.action !== 'ruled_out'
    );

    if (toArchive.length > 0) {
      this.previousDiagnoses = [...this.previousDiagnoses, ...toArchive];
      this.activeDiagnoses = toKeep;
    }

    // 2. Add new diagnoses to active
    if (this.diagnosisRows.length > 0) {
      this.activeDiagnoses = [...this.activeDiagnoses, ...this.diagnosisRows];
      this.diagnosisRows = [];
    }
  }

  updateActiveDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
    const row = this.activeDiagnoses.find(r => r.id === id);
    if (row) {
      if (field === 'status' && (value === 'CLINICAL' || value === 'CONFIRMED')) {
        row.status = value;
      } else {
        (row as any)[field] = value;
      }
    }
  }

  setMedicalHistoryData(data: MedicalHistoryDataPayload[]) {
    // If no data, nothing to update (limitation: cannot clear a category completely if sending empty list)
    if (!data || data.length === 0) return;

    // Identify categories being updated
    const categoriesToUpdate = new Set(data.map(item => item.category));

    // Remove existing data for these categories
    const otherData = this.medicalHistoryDataList.filter(
      item => !categoriesToUpdate.has(item.category)
    );

    // Append new data
    this.medicalHistoryDataList = [...otherData, ...data];
  }

  clearMedicalHistoryData() {
    this.medicalHistoryDataList = [];
  }

  get isEdit() {
    return this.editData !== null;
  }

  loadEditData(data: VisitItem) {
    runInAction(() => {
      this.editData = data;
      this.visitNumber.value = data.id.toString();

      this.visitDate.value = data.visit_date
        ? new Date(data.visit_date)
        : new Date();
      this.visitTime.value = data.visit_time || dayjs().format("HH:mm");
      this.seenBy.value = this.sessionStore.adminUser.fullName;
      this.consultationMode.value = data.consultation_mode || "In-person";
      this.menstrualStatus.value = data.menstrual_status || "Reproductive";
      this.menopauseAttainedYear.value = data.menopause_attained_year || "";

      this.weight.value = data.weight?.toString() || "";
      this.bpSystolic.value = data.bp?.split("/")[0] || "";
      this.bpDiastolic.value = data.bp?.split("/")[1] || "";
      this.pulse.value = data.pulse?.toString() || "";

      this.complaints.value = data.complaints || "";
      this.recentWeightChange.value = data.recent_weight_change || "No change";
      this.recentWeightChangeComments.value = data.recent_weight_change_comments || "";
      this.risks.value = data.risks || "";

      this.nextVisitDate.value = data.next_visit
        ? new Date(data.next_visit)
        : null;
      this.amountToCollect.value = data.amount_to_collect?.toString() || "";

      this.lmp.value = data.lmp ? dayjs(data.lmp, "YYYY-DD-MM").format("DD-MM-YYYY") : "";
      this.para.value = data.para || "";
      this.contraception.value = data.contraception || "";

      this.cervicalScreeningDone.value = data.cervical_screening_done || ((data as any).pap_smear_done === 'yes' || (data as any).hpv_test_done === 'yes' ? 'yes' : null);
      this.cervicalScreeningType.value = data.cervical_screening_type || ((data as any).pap_smear_done === 'yes' ? 'Pap smear' : (data as any).hpv_test_done === 'yes' ? 'HPV' : null);
      this.cervicalScreeningLastDate.value = data.cervical_screening_last_date ? new Date(data.cervical_screening_last_date) : ((data as any).last_pap_smear_date ? new Date((data as any).last_pap_smear_date) : ((data as any).last_hpv_test_date ? new Date((data as any).last_hpv_test_date) : null));
      this.cervicalScreeningResult.value = data.cervical_screening_result || (data as any).pap_smear_result || (data as any).hpv_result || null;

      this.previousSmear.value = data.previous_smear || "";
      this.menstrualCycles.value = data.menstrual_cycles || "";

      // Menstrual Pattern
      this.menstrualPattern.value = data.menstrual_pattern || null;
      this.menarcheAge.value = data.menarche_age || "";
      this.flow.value = data.flow || null;
      this.cycleLength.value = data.cycle_length || "";
      this.bleedingDuration.value = data.bleeding_duration || "";
      this.painWithPeriods.value = data.pain_with_periods || null;
      this.durationOfPain.value = data.duration_of_pain || [];
      this.interMenstrualBleeding.value = data.inter_menstrual_bleeding || "no";
      this.postCoitalBleeding.value = data.post_coital_bleeding || "no";

      this.micturition.value = data.micturition || "";
      this.micturitionComments.value = data.micturition_comments || "";

      this.bowels.value = data.bowels || "";
      this.bowelsComments.value = data.bowels_comments || "";

      this.height.value = data.height?.toString() || "";
      this.bmi.value = data.bmi?.toString() || "";
      this.pallor.value = data.pallor || "";
      this.goiter.value = data.goiter || "";
      this.cvs.value = data.cvs || "";
      this.breasts.value = data.breasts || "";
      this.rs.value = data.rs || "";
      this.pa.value = data.pa || "";

      this.veVV.value = data.ve_vv || "";
      this.cervix.value = data.cervix || "";
      this.uterus.value = data.uterus || "";
      this.adnexa.value = data.adnexa || "";

      this.impression.value = data.impression || "";
      this.labTest.value = data.lab_test || "";

      this.doctorNotes.value = data.doctor_notes || "";
      this.scans.value = data.scans || "";
      this.advice.value = data.advice || "";
      this.followUpDate.value = data.follow_up_date ? new Date(data.follow_up_date) : null;
      this.followUpOption.value = data.follow_up_option || (data.follow_up_date ? "specificDate" : "none");
      this.numberOfDays.value = data.number_of_days?.toString() || "";
      this.instructionsForNextVisit.value = data.instructions_for_next_visit || "";

      if (data.prescriptions_data) {
        this.prescriptionStore.loadPrescriptions(data.prescriptions_data as PrescriptionData[]);
      } else {
        this.prescriptionStore.clearPrescriptions();
      }

      if ((data as any).diagnosis_data) {
        this.diagnosisRows = (data as any).diagnosis_data;
      } else {
        this.diagnosisRows = [];
      }

      this.saveInitialFormState();
    });
  }

  resetForm() {
    runInAction(() => {
      this.editData = null;
      this.visitType.value = "";
      this.visitNumber.value = "1";
      this.visitType.error = undefined;
      this.visitDate.value = new Date();
      this.visitDate.error = undefined;
      this.visitTime.value = dayjs().format("HH:mm");
      this.visitTime.error = undefined;
      this.seenBy.value = this.sessionStore.adminUser.fullName;
      this.seenBy.error = undefined;
      this.visitCategory.value = "Normal";
      this.visitCategory.error = undefined;
      this.weight.value = "";
      this.weight.error = undefined;
      this.bpSystolic.value = "";
      this.bpSystolic.error = undefined;
      this.bpDiastolic.value = "";
      this.bpDiastolic.error = undefined;
      this.pulse.value = "";
      this.pulse.error = undefined;
      this.complaints.value = "";
      this.complaints.error = undefined;
      this.risks.value = "";
      this.risks.error = undefined;
      this.doctorNotes.value = "";
      this.doctorNotes.error = undefined;
      this.scans.value = "";
      this.scans.error = undefined;
      this.advice.value = "";
      this.advice.error = undefined;

      this.nextVisitDate.value = null;
      this.nextVisitDate.error = undefined;

      this.amountToCollect.value = "";
      this.amountToCollect.error = undefined;
      this.lmp.value = "";
      this.lmp.error = undefined;
      this.para.value = "";
      this.para.error = undefined;
      this.contraception.value = "";
      this.contraception.error = undefined;
      this.previousSmear.value = "";
      this.previousSmear.error = undefined;
      this.menstrualCycles.value = "";
      this.menstrualCycles.error = undefined;

      this.menstrualPattern.value = null;
      this.menarcheAge.value = "";
      this.flow.value = null;
      this.cycleLength.value = "";
      this.bleedingDuration.value = "";
      this.painWithPeriods.value = null;
      this.durationOfPain.value = [];
      this.interMenstrualBleeding.value = "no";
      this.postCoitalBleeding.value = "no";
      this.recentWeightChangeComments.value = "";

      this.micturition.value = "";
      this.micturition.error = undefined;
      this.micturitionComments.value = "";
      this.bowels.value = "";
      this.bowels.error = undefined;
      this.bowelsComments.value = "";

      this.height.value = "";
      this.height.error = undefined;
      this.bmi.value = "";
      this.bmi.error = undefined;
      this.pallor.value = "";
      this.pallor.error = undefined;
      this.goiter.value = "";
      this.goiter.error = undefined;
      this.cvs.value = "";
      this.cvs.error = undefined;
      this.breasts.value = "";
      this.breasts.error = undefined;
      this.rs.value = "";
      this.rs.error = undefined;
      this.pa.value = "";
      this.pa.error = undefined;

      this.veVV.value = "";
      this.veVV.error = undefined;
      this.cervix.value = "";
      this.cervix.error = undefined;
      this.uterus.value = "";
      this.uterus.error = undefined;
      this.adnexa.value = "";
      this.adnexa.error = undefined;

      this.impression.value = "";
      this.impression.error = undefined;

      this.labTest.value = "";
      this.labTest.error = undefined;

      this.followUpDate.value = null;
      this.followUpDate.error = undefined;

      this.followUpOption.value = "none";
      this.followUpOption.error = undefined;
      this.numberOfDays.value = "";
      this.numberOfDays.error = undefined;
      this.instructionsForNextVisit.value = "";
      this.instructionsForNextVisit.error = undefined;
      this.diagnosisRows = [];
      this.prescriptionStore.clearPrescriptions();
      this.clearMedicalHistoryData();

      this.saveInitialFormState();
    });
  }

  validateForm(): boolean {
    const isValid = this.form.validateForm();
    if (!isValid) {
      toast.error("Please fix the errors in the form");
      return false;
    }
    return true;
  }

  get hasAnyData(): boolean {
    return !!(
      this.menstrualStatus.value ||
      this.menopauseAttainedYear.value ||
      this.lmp.value ||
      this.para.value ||
      this.contraception.value ||
      this.cervicalScreeningDone.value ||
      this.menstrualPattern.value ||
      this.complaints.value ||
      this.recentWeightChange.value ||
      this.weight.value ||
      this.height.value ||
      this.bpSystolic.value ||
      this.bpDiastolic.value ||
      this.pulse.value ||
      this.pallor.value ||
      this.goiter.value ||
      this.cvs.value ||
      this.breasts.value ||
      this.rs.value ||
      this.pa.value ||
      this.veVV.value ||
      this.cervix.value ||
      this.uterus.value ||
      this.adnexa.value ||
      this.impression.value ||
      this.risks.value ||
      this.doctorNotes.value ||
      this.labTest.value ||
      this.scans.value ||
      this.advice.value ||
      this.prescriptionStore.prescriptionsList.length > 0 ||
      this.instructionsForNextVisit.value
    );
  }

  // ✅ UPDATED SUBMIT METHOD - Saves to VisitStorage
  async submit(onSuccess: () => void) {
    // Allow saving with medical history or minimal data
    // Removed hasAnyData check as it was too restrictive

    if (!this.validateForm()) return;

    try {
      runInAction(() => {
        this.submitState = DataState.loading();
      });

      // Add Logic: Call API
      if (!this.isEdit) {
        const payload = {
          visitHeaderReq: this.visitHeaderReqPayload,
          gynaecologyReq: this.gynaecologyReqPayload,
          examinationReq: this.examinationReqPayload,
          prescriptionReqList: this.prescriptionReqListPayload,
          investigationReqList: this.investigationReqListPayload,
          diagnosisReqList: this.diagnosisReqListPayload,
          diagnosisFollowUpReqList: this.diagnosisFollowUpReqListPayload,
          medicalHistoryDataList: this.medicalHistoryDataListPayload
        };

        const result = await GynacService.createVisit(payload);

        if (result.isError()) {
          throw result.getError();
        }

        console.log("✅ Created new gynac visit via API", result.getData());
      } else {
        // Update Logic
        const payload = {
          visitHeaderReq: this.visitHeaderReqPayload,
          gynaecologyReq: this.gynaecologyReqPayload,
          examinationReq: this.examinationReqPayload,
          prescriptionReqList: this.prescriptionReqListPayload,
          investigationReqList: this.investigationReqListPayload,
          diagnosisReqList: this.diagnosisReqListPayload,
          diagnosisFollowUpReqList: this.diagnosisFollowUpReqListPayload,
          medicalHistoryDataList: this.medicalHistoryDataListPayload
        };

        const result = await GynacService.updateVisit(
          this.currentPatientId,
          this.currentVisitId.toString(),
          payload
        );

        if (result.isError()) {
          throw result.getError();
        }

        console.log("✅ Updated gynac visit via API", result.getData());
      }


      runInAction(() => {
        this.submitState = DataState.data(undefined);
      });

      const message = this.isEdit
        ? "Gynac visit updated successfully"
        : "Gynac visit created successfully";
      toast.success(message);

      this.markAsSaved();

      // ✅ Navigate back (will trigger reload in list store)
      onSuccess();
    } catch (error) {
      console.error(error);
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      toast.error(appError.message, {
        description: appError.description
      });
    }
  }

  get examinationReqPayload(): ExaminationReq {
    const pId = this.currentPatientId || this.visitHeaderReqPayload.patientId;

    if (!pId) {
      throw new Error("Patient ID is missing for Examination Payload");
    }

    return {
      visitExaminationId: this.visitExaminationId || 0,
      visitId: this.currentVisitId,
      visitType: this.visitType.value || "GYNAEcologicalVisit",
      patientId: pId,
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

  get visitHeaderReqPayload(): VisitHeaderReq {
    return {
      visitHeaderId: this.visitHeaderId || 0,
      facilityId: 0,
      branchId: this.branch.value || 0,
      patientId: this.currentPatientId,
      appointmentId: 0,
      consultationMode: this.consultationMode.value,
      seenBy: this.sessionStore.adminUser?.userId ? parseInt(this.sessionStore.adminUser.userId) : null,
      visitId: this.currentVisitId,
      visitType: this.visitType.value,
      visitCategory: this.visitCategory.value || "Normal",
      visitDate: this.visitDate.value ? this.visitDate.value.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],

      visitTime: this.visitTime.value,
      advice: this.advice.value,
      followUpDate: this.followUpDate.value ? this.followUpDate.value.toISOString().split('T')[0] : undefined,
      doctorPrivateNotes: this.doctorPrivateNotes.value,
      followUpMode: this.nextVisitMode.value,
      followUpInstructions: this.instructionsForNextVisit.value
    };
  }

  get gynaecologyReqPayload(): GynaecologyReq {
    return {
      gyneVisitId: this.gyneVisitId || 0,
      patientId: this.currentPatientId,
      visitId: this.currentVisitId,
      presentComplaints: this.complaints.value,
      menstrualStatus: this.menstrualStatus.value,
      cervicalScreeningDone: this.cervicalScreeningDone.value,
      cervicalScreeningType: this.cervicalScreeningType.value,
      cervicalScreeningDate: this.cervicalScreeningLastDate.value ? this.cervicalScreeningLastDate.value.toISOString().split('T')[0] : undefined,
      cervicalScreeningResult: this.cervicalScreeningResult.value,

      // Ensure LMP is YYYY-MM-DD if value exists
      lmp: this.lmp.value ?
        (dayjs(this.lmp.value).isValid() ? dayjs(this.lmp.value).format('YYYY-MM-DD') : this.lmp.value)
        : undefined,

      // Strict Number conversion or undefined
      para: this.para.value ? parseInt(this.para.value) : undefined,

      contraception: this.contraception.value,
      menstrualPattern: this.menstrualPattern.value,

      menarche: this.menarcheAge.value ? parseInt(this.menarcheAge.value) : undefined,
      flow: this.flow.value,
      cycleLength: this.cycleLength.value ? parseInt(this.cycleLength.value) : undefined,
      bleedingDuration: this.bleedingDuration.value ? parseInt(this.bleedingDuration.value) : undefined,
      painWithPeriods: this.painWithPeriods.value,

      // Derive painDuration from durationOfPain array length, or undefined if empty
      painDuration: this.durationOfPain.value.length > 0 ? this.durationOfPain.value.length : undefined,

      interMenstrualSpotting: this.interMenstrualBleeding.value === "yes",
      postcoitalBleeding: this.postCoitalBleeding.value === "yes",
      micturition: this.micturition.value,
      bowels: this.bowels.value,
      weightChanges: this.recentWeightChange.value,
      micturitionComments: this.micturitionComments.value,
      bowelsComments: this.bowelsComments.value,
      weightChangeComments: this.recentWeightChangeComments.value
    };
  }

  get prescriptionReqListPayload(): PrescriptionReq[] {
    return this.prescriptionStore.prescriptionsList.map(p => ({
      id: p.id || 0,
      patientId: this.currentPatientId,
      doctorId: 0,
      visitId: this.currentVisitId,
      visitType: this.visitType.value,
      noteId: 0,
      visitDate: this.visitDate.value ? this.visitDate.value.toISOString() : new Date().toISOString(),
      medName: p.medicineName.value,
      dose: p.dose.value,
      frequency: p.frequency.value,
      duration: p.duration.value,
      instructions: p.instructions.value,
      url: "",
      medIntakeTiming: p.medIntakeTiming.value,
    }));
  }

  get investigationReqListPayload(): InvestigationReq[] {
    // Assuming store has investigations state structured similarly or we parse strings
    // Since labTest and scans are single text fields in current store, we might need to split them or send as single entry?
    // Based on payload structure it seems to expect a list. If `labTest` contains multiple, logic might be needed.
    // For now, mapping the single field to one entry if populated.
    const list: InvestigationReq[] = [];
    if (this.labTest.value || this.scans.value) {
      list.push({
        id: this.investigationIds.get(0) || 0,
        patientId: this.currentPatientId,
        doctorId: 0,
        noteId: 0,
        prescribedAt: new Date().toISOString(),
        test: this.labTest.value,
        scans: this.scans.value,
        doctorPresUrl: "",
        testUpdatedStatus: "Pending",
        scanUpdatedStatus: "Pending"
      });
    }
    return list;
  }

  get diagnosisReqListPayload(): DiagnosisReq[] {
    return this.diagnosisRows.map(row => ({
      visitDiagnosisId: this.diagnosisEntityIds.get(row.id) || 0,
      patientId: this.currentPatientId,
      visitId: this.currentVisitId,
      visitType: this.visitType.value,
      diagnosisName: row.diagnosis, // This sends the text from the search input (e.g., "PCOS")
      icdCode: row.icd,
      diagnosisInitialStatus: row.status,
      diagnosisTreatment: row.plan,
      diagnosisFinalStatus: row.action === 'resolved' ? 'RESOLVED' : 'ACTIVE',
      diagnosisFinalVisitId: 0,
      diagnosisResolvedDate: row.action === 'resolved' ? new Date().toISOString().split('T')[0] : undefined,
      notes: row.notes
    }));
  }

  get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] {
    // Generate follow-up entries for ALL active diagnoses
    // This ensures that even if user doesn't fill new fields, we still track the diagnosis
    return this.activeDiagnoses.map(row => {
      // Determine if this is a new follow-up entry or updating existing one
      const existingFollowupId = this.diagnosisFollowupIds.get(row.id) || 0;
      const isNewFollowup = existingFollowupId === 0;

      return {
        diagnosisFollowupId: existingFollowupId,
        patientId: this.currentPatientId,
        visitDiagnosisId: parseInt(row.id.replace(/\D/g, '')) || 0,
        visitId: this.currentVisitId,
        visitType: this.visitType.value || "GYNAEcologicalVisit",
        // initialOrigin: true only for the first follow-up entry
        initialOrigin: isNewFollowup,
        diagnosisName: row.diagnosis, // Map diagnosis name
        // Use NEW values if provided, otherwise use original values
        // This ensures we always send valid data even if fields are empty
        diagnosisStatus: row.newStatus || row.status || "CLINICAL",
        treatment: row.newPlan || row.plan || "",
        notes: row.newNotes || row.notes || ""
      };
    });
  }

  get medicalHistoryDataListPayload(): MedicalHistoryData[] {
    // Return the medical history data collected from the Medical History tab
    // The data is populated when user saves Past History in the Medical History tab
    return this.medicalHistoryDataList as MedicalHistoryData[];
  }


  currentPatientId: string = "";
  currentVisitId: number = 0;

  async loadBranchOptions() {
    try {
      const result = await getBranchOptions();
      if (result.isData()) {
        runInAction(() => {
          this.branchOptions = result.getData();
        });
      }
    } catch (error) {
      console.error("Failed to load branch options:", error);
    }
  }

  async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
    this.currentPatientId = patientId;
    // Load static data
    this.loadBranchOptions();

    await this.appointmentDetailsStore.loadAppointmentDetails(patientId);

    // Fetch visit number only in Add mode
    if (!isEditMode && !this.editData) {
      const result = await GynacService.getVisitNumber(patientId.toString());
      if (result.isData()) {
        runInAction(() => {
          const num = result.getData();
          this.visitNumber.value = num.toString();
          this.currentVisitId = num;

          // Load Previous Visit Data (currentVisitId - 1)
          this.loadPreviousVisitData(patientId, num);
        });
      }
    }
  }
  async loadVisitData(patientId: string, visitId: string) {
    runInAction(() => {
      this.initDataLoadState = DataState.loading();
    });

    const response = await GynacService.getVisitDetails(patientId, visitId);

    if (response.isError()) {
      runInAction(() => {
        this.initDataLoadState = DataState.error(response.getError());
      });
      return;
    }

    const data = response.getData();

    runInAction(() => {
      // Visit Details
      if (data.visitHeaderEntity) {
        this.visitHeaderId = data.visitHeaderEntity.visitHeaderId || 0; // Store for update
        this.visitType.set(data.visitHeaderEntity.visitType || "");
        this.visitNumber.set(data.visitHeaderEntity.visitId?.toString() || "");
        this.currentVisitId = data.visitHeaderEntity.visitId || 0;
        this.visitDate.set(data.visitHeaderEntity.visitDate ? new Date(data.visitHeaderEntity.visitDate) : null);
        this.visitTime.set(data.visitHeaderEntity.visitTime || "");
        // Default to logged-in user if seenBy is empty, falling back to empty string
        const fallbackSeenBy = this.sessionStore.isLoggedIn ? this.sessionStore.currentUser.fullName : "";
        this.seenBy.set(data.visitHeaderEntity.doctorName || data.visitHeaderEntity.seenBy?.toString() || fallbackSeenBy);
        this.consultationMode.set(data.visitHeaderEntity.consultationMode || null);
        this.visitCategory.set(data.visitHeaderEntity.visitCategory || "Normal");
        this.advice.set(data.visitHeaderEntity.advice || "");
        this.doctorName.set(data.visitHeaderEntity.doctorName || "");
        this.doctorPrivateNotes.set(data.visitHeaderEntity.doctorPrivateNotes || "");
        this.nextVisitMode.set(data.visitHeaderEntity.followUpMode || "in_person");
        this.instructionsForNextVisit.set(data.visitHeaderEntity.followUpInstructions || "");
        this.branch.set(data.visitHeaderEntity.branchId || null);

        if (data.visitHeaderEntity.followUpDate) {
          this.followUpOption.set("specificDate");
          this.followUpDate.set(new Date(data.visitHeaderEntity.followUpDate));
        } else {
          this.followUpOption.set("none");
        }
      }

      // Gynaecology Entity
      if (data.gynaecologyEntity) {
        this.gyneVisitId = data.gynaecologyEntity.gyneVisitId || 0; // Store for update
        const gyn = data.gynaecologyEntity;
        this.menstrualStatus.set(gyn.menstrualStatus || null);
        this.menopauseAttainedYear.set(gyn.menarche?.toString() || "");
        this.lmp.set(gyn.lmp ? dayjs(gyn.lmp, "YYYY-DD-MM").format("DD-MM-YYYY") : "");
        this.para.set(gyn.para?.toString() || "");
        this.contraception.set(gyn.contraception || null);

        this.menstrualPattern.set(gyn.menstrualPattern || null);
        this.menarcheAge.set(gyn.menarche?.toString() || "");
        this.flow.set(gyn.flow || null);
        this.cycleLength.set(gyn.cycleLength?.toString() || "");
        this.bleedingDuration.set(gyn.bleedingDuration?.toString() || "");
        this.painWithPeriods.set(gyn.painWithPeriods || null);
        // painDuration
        if (gyn.painDuration) {
          const days = [];
          for (let i = 1; i <= gyn.painDuration; i++) days.push(i.toString());
          this.durationOfPain.set(days);
        }

        this.interMenstrualBleeding.set(gyn.interMenstrualSpotting ? "yes" : "no");
        this.postCoitalBleeding.set(gyn.postcoitalBleeding ? "yes" : "no");

        this.micturition.set(gyn.micturition || null);
        this.micturitionComments.set(gyn.micturitionComments || "");
        this.bowels.set(gyn.bowels || null);
        this.bowelsComments.set(gyn.bowelsComments || "");
        this.complaints.set(gyn.presentComplaints || "");
        this.recentWeightChange.set(gyn.weightChanges || null);
        this.recentWeightChangeComments.set(gyn.weightChangeComments || "");

        this.cervicalScreeningDone.set(gyn.cervicalScreeningDone || null);
        this.cervicalScreeningType.set(gyn.cervicalScreeningType || null);
        this.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate ? new Date(gyn.cervicalScreeningDate) : null);
        this.cervicalScreeningResult.set(gyn.cervicalScreeningResult || null);
      }

      // Examination Entity
      if (data.examinationEntity) {
        this.visitExaminationId = data.examinationEntity.visitExaminationId || 0; // Store for update
        const exam = data.examinationEntity;
        this.height.set(exam.examHeight?.toString() || "");
        this.weight.set(exam.examWeight?.toString() || "");
        this.bmi.set(exam.examBmi?.toString() || "");
        this.pulse.set(exam.examPulse?.toString() || "");
        this.bpSystolic.set(exam.examBpSystolic?.toString() || "");
        this.bpDiastolic.set(exam.examBpDiastolic?.toString() || "");
        this.pallor.set(exam.pallor || "");
        this.goiter.set(exam.thyroid || "");
        this.cvs.set(exam.cvs || "");
        this.breasts.set(exam.breats || "");
        this.rs.set(exam.respiratorySystem || "");
        this.pa.set(exam.perAbdomen || "");
        this.veVV.set(exam.vaginaVulva || "");
        this.cervix.set(exam.cervix || "");
        this.uterus.set(exam.uterus || "");
        this.adnexa.set(exam.adnexa || "");
      }

      // Diagnosis
      this.diagnosisEntityIds.clear();
      this.diagnosisFollowupIds.clear();

      if (data.diagnosisEntityList) {
        // Map API response to UI rows
        this.diagnosisRows = data.diagnosisEntityList.map((d, index) => {
          const rowId = `curr-${index + 1}`;
          if (d.visitDiagnosisId) {
            this.diagnosisEntityIds.set(rowId, d.visitDiagnosisId); // Store ID map
          }
          return {
            id: rowId,
            diagnosis: d.diagnosisName || d.icdCode || "", // Using diagnosisName if available
            icd: d.icdCode || "",
            status: (d.diagnosisInitialStatus as "CLINICAL" | "CONFIRMED") || "CLINICAL",
            plan: d.diagnosisTreatment || "",
            notes: d.notes || "",
            action: d.diagnosisFinalStatus === 'RESOLVED' ? 'resolved' : 'maintain'
          };
        });
      }

      // Active Diagnosis (Follow Ups)
      if (data.diagnosisFollowupEntityList) {
        this.activeDiagnoses = data.diagnosisFollowupEntityList.map((d, index) => {
          const rowId = `active-${index + 1}`;
          // Store both visitDiagnosisId (link to original) and diagnosisFollowupId (for this visit update)
          if (d.diagnosisFollowupId) {
            this.diagnosisFollowupIds.set(rowId, d.diagnosisFollowupId);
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
      this.prescriptionIds.clear(); // Clear map, though unused for payload now
      if (data.prescriptionDetailsEntities) {
        const meds = data.prescriptionDetailsEntities.map((p, index) => {
          // Explicitly map presscriptionId (response) to id (store/request)
          const pId = p.presscriptionId || 0;
          if (pId) {
            this.prescriptionIds.set(index, pId);
          }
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
        this.prescriptionStore.loadPrescriptions(meds);
      }

      // Investigations
      this.investigationIds.clear();
      if (data.investigationHistoryEntity) {
        const tests = data.investigationHistoryEntity.map((inv, index) => {
          if (inv.investigationId) {
            this.investigationIds.set(index, inv.investigationId);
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
          this.labTest.set(tests[0].test || "");
          this.scans.set(tests[0].scans || "");
        }
      }

      this.initDataLoadState = DataState.data(undefined);
      this.saveInitialFormState();
      this.editData = { id: parseInt(visitId) } as VisitItem;

      // Load Previous Visit Data (currentVisitId - 1)
      this.loadPreviousVisitData(patientId, this.editData.id);
    });
  }

  // New Property for Previous Visit Data
  previousVisitData: any | null = null; // Typing loosely for now or use VisitDetailsResponse

  async loadPreviousVisitData(patientId: string, currentVisitId: number) {
    if (currentVisitId <= 1) {
      runInAction(() => {
        this.previousVisitData = null;
      });
      return;
    }

    const prevId = currentVisitId - 1;
    const result = await GynacService.getVisitDetails(patientId, prevId.toString());

    runInAction(() => {
      if (result.isData()) {
        this.previousVisitData = result.getData();

        // Populate Active Diagnoses for Review in Add Mode
        // If we are adding a new visit, the "active" list comes from:
        // 1. Previous active diagnoses (diagnosisFollowupEntityList)
        // 2. Newly created diagnoses in the previous visit (diagnosisEntityList)
        if (!this.editData) {
          const prevFollowUps = this.previousVisitData.diagnosisFollowupEntityList || [];
          const prevNewDiagnoses = this.previousVisitData.diagnosisEntityList || [];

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
            visitDate: this.previousVisitData.visitHeaderEntity?.visitDate ? new Date(this.previousVisitData.visitHeaderEntity.visitDate) : new Date(),
            action: undefined
          }));

          this.activeDiagnoses = [...mappedFollowUps, ...mappedNewDiagnoses];
        }

      } else {
        this.previousVisitData = null;
      }
    });
  }
}