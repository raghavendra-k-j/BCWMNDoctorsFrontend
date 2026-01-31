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
  buildSeenByValidator
} from "@/domain/validation/gynac-validations";
import type { SessionStore } from "@/features/session/store";
import type { Branch } from "@/domain/branch-management/models/branch";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import { PrescriptionStore } from "../presciption/prescription-store";
import type { PrescriptionData } from "../presciption/prescription-store";
import { AppointmentDetailsStore } from "../apptdetails/store";
import { GynecologyStore } from "./gayne-store";
import { GynacDiagnosisStore, type DiagnosisRow } from "./gynac-diagnosis-store";
import { GynacFollowUpStore } from "./gynac-followup-store";
import { GynacPayloadBuilder } from "./gynac-payload-builder";
import { GynacDataLoader } from "./gynac-data-loader";

// Re-export for compatibility
export type { DiagnosisRow };

export class GynacAddStore extends GynecologyStore {
  // form inherited from GynecologyStore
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

  // Sub-stores
  diagnosisStore: GynacDiagnosisStore;
  followUpStore: GynacFollowUpStore;
  payloadBuilder: GynacPayloadBuilder;
  dataLoader: GynacDataLoader;
  prescriptionStore: PrescriptionStore;
  appointmentDetailsStore: AppointmentDetailsStore;

  // Delegated Getters for FollowUpStore
  get advice() { return this.followUpStore.advice; }
  get followUpDate() { return this.followUpStore.followUpDate; }
  get amountToCollect() { return this.followUpStore.amountToCollect; }
  get nextVisitDate() { return this.followUpStore.nextVisitDate; }
  get nextVisitMode() { return this.followUpStore.nextVisitMode; }
  get followUpOption() { return this.followUpStore.followUpOption; }
  get numberOfDays() { return this.followUpStore.numberOfDays; }
  get instructionsForNextVisit() { return this.followUpStore.instructionsForNextVisit; }

  // Delegated Getters for DiagnosisStore
  get diagnosisRows() { return this.diagnosisStore.diagnosisRows; }
  set diagnosisRows(val) { this.diagnosisStore.diagnosisRows = val; }

  get activeDiagnoses() { return this.diagnosisStore.activeDiagnoses; }
  set activeDiagnoses(val) { this.diagnosisStore.activeDiagnoses = val; }

  get previousDiagnoses() { return this.diagnosisStore.previousDiagnoses; }
  set previousDiagnoses(val) { this.diagnosisStore.previousDiagnoses = val; }

  // State Management
  submitState: DataState<void> = DataState.init();
  initDataLoadState: DataState<void> = DataState.init();
  editData: VisitItem | null = null;

  // Medical History Data
  medicalHistoryDataList: MedicalHistoryDataPayload[] = [];

  // Entity IDs for Update Operations
  public visitHeaderId: number = 0;
  // gyneVisitId and visitExaminationId inherited
  // diagnosis IDs moved to diagnosisStore
  private prescriptionIds: Map<number, number> = new Map(); // prescription row index -> prescriptionId
  public investigationIds: Map<number, number> = new Map(); // investigation row index -> investigationId

  // Branch Options
  branchOptions: Branch[] = [];

  // Unsaved Changes Tracking
  private initialFormState: Record<string, any> = {};
  hasFormBeenTouched = false;

  constructor(sessionStore: SessionStore) {
    super();
    this.sessionStore = sessionStore;
    this.prescriptionStore = new PrescriptionStore();
    this.appointmentDetailsStore = new AppointmentDetailsStore();
    this.payloadBuilder = new GynacPayloadBuilder(this);
    this.dataLoader = new GynacDataLoader(this);

    // Initialize Visit Fields first so we can pass getVisitDate
    this.initVisitFields();

    // Initialize Sub-stores
    this.diagnosisStore = new GynacDiagnosisStore();
    this.followUpStore = new GynacFollowUpStore(this.form, () => this.visitDate.value);

    makeObservable(this, {
      submitState: observable.ref,
      initDataLoadState: observable.ref,
      editData: observable,
      hasFormBeenTouched: observable,
      hasUnsavedChanges: computed,
      markAsSaved: action,
      markAsTouched: action,
      loadAppointmentDetails: action,
      activeDiagnoses: computed, // Mark getters as computed if needed, or just let them proxy
      diagnosisRows: computed,
      previousDiagnoses: computed,

      medicalHistoryDataList: observable,
      setMedicalHistoryData: action,
      clearMedicalHistoryData: action,
      currentVisitId: observable,
      previousVisitData: observable.ref,
      isEdit: computed // Override check
    });

    this.setupChangeTracking();
    // Inherited setups called in super
    this.loadBranchOptions();
  }

  // Override getter
  override get isEdit() {
    return this.editData !== null;
  }

  // setupMenstrualReset and setupScreeningReset removed (inherited)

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

      const val1 = current === undefined || current === null ? "" : current;
      const val2 = initial === undefined || initial === null ? "" : initial;
      return val1 !== val2;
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

  initVisitFields() {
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
  }

  calculateFollowUpDate() {
    this.followUpStore.calculateFollowUpDate();
  }

  addDiagnosisRow(diagnosis = "", icd = "") {
    this.diagnosisStore.addDiagnosisRow(diagnosis, icd);
  }

  removeDiagnosisRow(id: string) {
    this.diagnosisStore.removeDiagnosisRow(id);
  }

  updateDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
    this.diagnosisStore.updateDiagnosisRow(id, field, value);
  }

  clearAllDiagnoses() {
    this.diagnosisStore.clearAllDiagnoses();
  }

  saveDiagnoses() {
    this.diagnosisStore.saveDiagnoses();
  }

  updateActiveDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
    this.diagnosisStore.updateActiveDiagnosisRow(id, field, value);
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

  // isEdit getter overridden in class definition

  loadEditData(data: VisitItem) {
    if (!data) return;
    runInAction(() => {
      this.editData = data;
      this.visitNumber.value = data.id?.toString() || "";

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
      // this.lmp.value = data.lmp ? dayjs(data.lmp).format("DD-MM-YYYY") : "";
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
    return this.payloadBuilder.examinationReqPayload;
  }

  get visitHeaderReqPayload(): VisitHeaderReq {
    return this.payloadBuilder.visitHeaderReqPayload;
  }

  get gynaecologyReqPayload(): GynaecologyReq {
    return this.payloadBuilder.gynaecologyReqPayload;
  }

  get prescriptionReqListPayload(): PrescriptionReq[] {
    return this.payloadBuilder.prescriptionReqListPayload;
  }

  get investigationReqListPayload(): InvestigationReq[] {
    return this.payloadBuilder.investigationReqListPayload;
  }

  get diagnosisReqListPayload(): DiagnosisReq[] {
    return this.payloadBuilder.diagnosisReqListPayload;
  }

  get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] {
    return this.payloadBuilder.diagnosisFollowUpReqListPayload;
  }

  get medicalHistoryDataListPayload(): MedicalHistoryData[] {
    return this.payloadBuilder.medicalHistoryDataListPayload;
  }


  currentPatientId: string = "";
  currentVisitId: number = 0;

  async loadBranchOptions() {
    await this.dataLoader.loadBranchOptions();
  }

  async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
    await this.dataLoader.loadAppointmentDetails(patientId, isEditMode);
  }

  async loadVisitData(patientId: string, visitId: string) {
    await this.dataLoader.loadVisitData(patientId, visitId);
  }

  // New Property for Previous Visit Data
  previousVisitData: any | null = null; // Typing loosely for now or use VisitDetailsResponse

  async loadPreviousVisitData(patientId: string, currentVisitId: number) {
    await this.dataLoader.loadPreviousVisitData(patientId, currentVisitId);
  }
}