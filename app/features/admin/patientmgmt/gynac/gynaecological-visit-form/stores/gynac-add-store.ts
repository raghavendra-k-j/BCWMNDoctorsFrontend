
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { createPatientMedicalHistory } from "@/domain/medical-history/services/medical-history-service";
import { createPrescriptions } from "@/domain/prescriptions/services/prescription-service";
import type { SessionStore } from "@/features/session/store";
import { errorToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { toast } from "sonner";
import type { VisitApptStore } from "../../../components/visit-appt/store";
import type { MedicalHistoryDataStore } from "../../../medical-history/store";
import type { DiagnosisFollowUpReq } from "../../api/models/diagnosis-followup-schema";
import type { DiagnosisReq } from "../../api/models/diagnosis-req";
import type { ExaminationReq } from "../../api/models/examination-req";
import type { GynaecologyReq } from "../../api/models/gynaecology-req";
import type { InvestigationReq } from "../../api/models/investigation-req";
import type { MedicalHistoryData } from "../../api/models/medical-history-data";
import type { PrescriptionReq } from "../../api/models/prescription-req";
import { GynacService } from "../../api/services/services";
import { GynacFollowUpStore } from "../../followup/gynac-followup-store";
import { PrescriptionStore } from "../../presciption/prescription-store";
import type { VisitItem } from "../../store";
import { GynacDiagnosisStore, type DiagnosisRow } from "../../tabs/diagnosis/store/gynac-diagnosis-store";
import type { MedicalHistoryDataPayload } from "../../utils/context/gynac-medical-history-context";
import { GynacBranchStore } from "./gynac-branch-store";
import { GynacDataLoader } from "./gynac-data-loader";
import { GynacFormStore } from "./gynac-form-store";

export type { DiagnosisRow };

export class GynacAddStore {

  sessionStore: SessionStore;

  //region Sub-stores
  formStore: GynacFormStore;
  diagnosisStore: GynacDiagnosisStore;
  followUpStore: GynacFollowUpStore;
  dataLoader: GynacDataLoader;
  prescriptionStore: PrescriptionStore;
  branchStore: GynacBranchStore;
  //endregion

  //region State & Tracking
  submitState: DataState<void> = DataState.init();
  initDataLoadState: DataState<void> = DataState.init();
  previousVisitLoadState: DataState<any> = DataState.init();
  editData: VisitItem | null = null;
  medicalHistoryDataList: MedicalHistoryDataPayload[] = [];
  currentMedicationsList: PrescriptionReq[] = [];
  currentPatientId: string = "";
  currentVisitId: number = 0;
  visitHeaderId: number = 0;
  gyneVisitId: number = 0;
  visitExaminationId: number = 0;
  investigationIds: Map<number, number> = new Map();
  previousVisitData: any | null = null;
  isSubmitting: boolean = false;
  completeAppt: boolean = false;

  visitApptStore: VisitApptStore;
  medicalHistoryStore: MedicalHistoryDataStore;

  constructor(sessionStore: SessionStore, visitApptStore: VisitApptStore, medicalHistoryStore: MedicalHistoryDataStore) {
    this.sessionStore = sessionStore;
    this.visitApptStore = visitApptStore;
    this.medicalHistoryStore = medicalHistoryStore;
    this.prescriptionStore = new PrescriptionStore();
    this.branchStore = new GynacBranchStore();
    this.diagnosisStore = new GynacDiagnosisStore();
    this.dataLoader = new GynacDataLoader(this);
    this.formStore = new GynacFormStore(this);
    this.followUpStore = new GynacFollowUpStore(this.formStore.form, () => this.formStore.visitDate.value);

    makeObservable(this, {
      submitState: observable.ref,
      initDataLoadState: observable.ref,
      previousVisitLoadState: observable.ref,
      editData: observable,
      medicalHistoryDataList: observable,
      currentVisitId: observable,
      investigationIds: observable,
      previousVisitData: observable.ref,
      isEdit: computed,
      hasUnsavedChanges: computed,
      activeDiagnoses: computed,
      diagnosisRows: computed,
      isSubmitting: observable,
      completeAppt: observable,
      submit: action,
      resetForm: action,
      loadBranchOptions: action,
      setCompleteAppt: action,
    });

    this.setupChangeTracking();
    this.branchStore.loadBranchOptions();
  }

  //region Common Getters (Proxying)
  get form() { return this.formStore.form; }
  get isEdit() { return this.editData !== null; }
  get branchOptions() { return this.branchStore.branchOptions; }
  get diagnosisRows() { return this.diagnosisStore.diagnosisRows; }
  get activeDiagnoses() { return this.diagnosisStore.activeDiagnoses; }
  get advice() { return this.followUpStore.advice; }
  get followUpDate() { return this.followUpStore.followUpDate; }
  get nextVisitMode() { return this.followUpStore.nextVisitMode; }
  get instructionsForNextVisit() { return this.followUpStore.instructionsForNextVisit; }
  get followUpUnit() { return this.followUpStore.followUpUnit; }
  get followUpValue() { return this.followUpStore.followUpValue; }

  get seenBy() { return this.formStore.seenBy; }
  get consultationMode() { return this.formStore.consultationMode; }
  get branch() { return this.formStore.branch; }
  get branchName() { return this.formStore.branchName; }
  get doctorPrivateNotes() { return this.formStore.doctorPrivateNotes; }

  // Field Proxying for UI/Validators
  get visitCategory() { return this.formStore.visitCategory; }
  get visitNumber() { return this.formStore.visitNumber; }
  get visitDate() { return this.formStore.visitDate; }
  get visitTime() { return this.formStore.visitTime; }
  get menstrualStatus() { return this.formStore.menstrualStatus; }
  get menopauseAttainedYear() { return this.formStore.menopauseAttainedYear; }
  get lmp() { return this.formStore.lmp; }
  get para() { return this.formStore.para; }
  get contraception() { return this.formStore.contraception; }
  get cervicalScreeningDone() { return this.formStore.cervicalScreeningDone; }
  get cervicalScreeningType() { return this.formStore.cervicalScreeningType; }
  get cervicalScreeningLastDate() { return this.formStore.cervicalScreeningLastDate; }
  get cervicalScreeningResult() { return this.formStore.cervicalScreeningResult; }
  get previousSmear() { return this.formStore.previousSmear; }
  get menstrualCycles() { return this.formStore.menstrualCycles; }
  get menstrualPattern() { return this.formStore.menstrualPattern; }
  get menarcheAge() { return this.formStore.menarcheAge; }
  get flow() { return this.formStore.flow; }
  get cycleLength() { return this.formStore.cycleLength; }
  get bleedingDuration() { return this.formStore.bleedingDuration; }
  get painWithPeriods() { return this.formStore.painWithPeriods; }
  get durationOfPain() { return this.formStore.durationOfPain; }
  get interMenstrualBleeding() { return this.formStore.interMenstrualBleeding; }
  get postCoitalBleeding() { return this.formStore.postCoitalBleeding; }
  get micturition() { return this.formStore.micturition; }
  get micturitionComments() { return this.formStore.micturitionComments; }
  get bowels() { return this.formStore.bowels; }
  get bowelsComments() { return this.formStore.bowelsComments; }
  get recentWeightChange() { return this.formStore.recentWeightChange; }
  get recentWeightChangeComments() { return this.formStore.recentWeightChangeComments; }
  get complaints() { return this.formStore.complaints; }
  get weight() { return this.formStore.weight; }
  get height() { return this.formStore.height; }
  get pulse() { return this.formStore.pulse; }
  get bpSystolic() { return this.formStore.bpSystolic; }
  get bpDiastolic() { return this.formStore.bpDiastolic; }
  get pallor() { return this.formStore.pallor; }
  get goiter() { return this.formStore.goiter; }
  get cvs() { return this.formStore.cvs; }
  get breasts() { return this.formStore.breasts; }
  get rs() { return this.formStore.rs; }
  get pa() { return this.formStore.pa; }
  get veVV() { return this.formStore.veVV; }
  get cervix() { return this.formStore.cervix; }
  get uterus() { return this.formStore.uterus; }
  get adnexa() { return this.formStore.adnexa; }
  get impression() { return this.formStore.impression; }
  get risks() { return this.formStore.risks; }
  get doctorNotes() { return this.formStore.doctorNotes; }
  get scans() { return this.formStore.scans; }
  get labTest() { return this.formStore.labTest; }
  get doctorName() { return this.formStore.doctorName; }

  //endregion

  //region Operations
  async submit(onSuccess: () => void) {
    logger.debug("Submitting gynac visit");
    // Validate form and show error if validation fails
    if (!this.form.validateForm()) {
      const errors = this.form.getErrors();
      const errorMessages = Object.entries(errors)
        .map(([field, error]) => `${field}: ${error}`)
        .join("\n");
      // console.log("Validation Errors:", errors); // Keep for debugging if needed
      toast.error(`Please correct the following errors:\n${errorMessages}`);
      return;
    }

    // Validate diagnosis rows - ensure all added rows have a diagnosis name
    if (this.diagnosisStore.diagnosisRows.length > 0) {
      const hasEmptyDiagnosis = this.diagnosisStore.diagnosisRows.some(row => !row.diagnosis?.trim());
      if (hasEmptyDiagnosis) {
        toast.error("Please select a diagnosis name for all added rows before saving.");
        return;
      }
    }


    try {
      const medicalHistory = this.medicalHistoryStore.getData({
        patientId: this.currentPatientId,
        visitId: "0",
        visitType: VisitInternalCategory.GYNAE.medicalHistoryInternalValue,
        doctorId: this.sessionStore.adminUser.userId,
      });
      const allMedicalHistory = [
        ...medicalHistory.pastHistory,
        ...medicalHistory.surgicalHistory,
        ...medicalHistory.familyHistory,
        ...medicalHistory.personalHistory,
        ...medicalHistory.drugAllergies,
      ];
      const saveMedicalHistoryRes = (await createPatientMedicalHistory(allMedicalHistory)).getOrThrow();
      const savedCurrentMedications = (await createPrescriptions({ prescriptions: medicalHistory.currentMedications }));
    }
    catch (error) {
      logger.debug("Failed to save medical history", error);
      errorToast("Failed to save medical history");
      return;
    }


    try {
      runInAction(() => {
        this.submitState = DataState.loading();
        this.isSubmitting = true;
      });
      let result;
      if (this.isEdit) {
        const payload = this.formStore.getUpsertPayload();
        result = await GynacService.updateVisit(this.currentPatientId, this.currentVisitId.toString(), payload);
      } else {
        const payload = this.formStore.getUpsertPayload();
        result = await GynacService.createVisit(payload);
      }
      if (result.isError()) throw result.getError();
      runInAction(() => this.submitState = DataState.data(undefined));
      toast.success(this.isEdit ? "Gynac visit updated successfully" : "Gynac visit created successfully");
      this.markAsSaved();
      onSuccess();
    } catch (error) {
      runInAction(() => {
        this.submitState = DataState.error(AppError.fromAny(error));
        this.isSubmitting = false;
      });
      const errorMessage = this.submitState.error?.message || "Failed to save gynac visit";
      toast.error(errorMessage);
      console.error("Gynac form submission error:", error);
    }
  }

  loadEditData(data: VisitItem) {
    this.editData = data;
    if (this.currentPatientId && data.id) {
      this.loadVisitData(this.currentPatientId, data.id.toString());
    }
  }

  resetForm() { this.formStore.resetForm(); }
  markAsSaved() {
    this.form.captureInitialState();
  }
  get hasUnsavedChanges() {
    if (this.isSubmitting) return false;
    return this.form.hasChanges;
  }
  private setupChangeTracking() { reaction(() => this.formStore.stateForChanges, () => { }); }
  //endregion

  //region Data Loading
  async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) { await this.dataLoader.loadAppointmentDetails(patientId, isEditMode); }
  async loadVisitData(patientId: string, visitId: string) { await this.dataLoader.loadVisitData(patientId, visitId); }
  async loadPreviousVisitData(patientId: string, visitId: number) { await this.dataLoader.loadPreviousVisitData(patientId, visitId); }
  async loadMenarcheHeight(patientId: string, visitId: number | string) { await this.dataLoader.loadMenarcheHeight(patientId, visitId); }
  //endregion

  //region Sub-store delegates (Additions)
  setFollowUpUnit = (unit: string) => this.followUpStore.setFollowUpUnit(unit);
  addDiagnosisRow = (d = "", i = "") => this.diagnosisStore.addDiagnosisRow(d, i);
  removeDiagnosisRow = (id: string) => this.diagnosisStore.removeDiagnosisRow(id);
  updateDiagnosisRow = (id: string, f: keyof DiagnosisRow, v: any) => this.diagnosisStore.updateDiagnosisRow(id, f, v);
  updateActiveDiagnosisRow = (id: string, f: keyof DiagnosisRow, v: any) => this.diagnosisStore.updateActiveDiagnosisRow(id, f, v);
  clearAllDiagnoses = () => this.diagnosisStore.clearAllDiagnoses();
  setMedicalHistoryData = (data: MedicalHistoryDataPayload[]) => {
    const cats = new Set(data.map(i => i.category));
    this.medicalHistoryDataList = [...this.medicalHistoryDataList.filter(i => !cats.has(i.category)), ...data];
  };
  setCurrentMedicationsData = (data: PrescriptionReq[]) => {
    this.currentMedicationsList = data;
  };
  clearMedicalHistoryData = () => {
    this.medicalHistoryDataList = [];
    this.currentMedicationsList = [];
  };
  loadBranchOptions = () => this.branchStore.loadBranchOptions();

  //region completeAppt Management
  setCompleteAppt(value: boolean) {
    this.completeAppt = value;
  }
  //endregion

  //region Payload Proxies (for sub-stores or logic)
  get prescriptionReqListPayload(): PrescriptionReq[] {
    return [
      ...this.prescriptionStore.getPrescriptionsForAPI(this.currentPatientId, this.currentVisitId || null),
      ...this.currentMedicationsList
    ];
  }
  get investigationReqListPayload(): InvestigationReq[] {
    if (!this.labTest.value && !this.scans.value) return [];

    // Get the ID associated with the first investigation (index 0) if it exists
    const id = this.investigationIds.get(0) || null;

    return [{
      id: id,
      test: this.labTest.value,
      scans: this.scans.value,
      patientId: this.currentPatientId,
      visitId: this.currentVisitId || null,
      visitType: "Gynae"
    }];
  }
  get diagnosisReqListPayload(): DiagnosisReq[] { return this.diagnosisStore.getDiagnosisPayload(this.currentPatientId, this.currentVisitId); }
  get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] { return this.diagnosisStore.getFollowUpPayload(this.currentPatientId, this.currentVisitId); }
  get medicalHistoryDataListPayload(): MedicalHistoryData[] {
    return this.medicalHistoryDataList.map(i => ({
      medicalHistoryDataId: 0,
      facilityId: 0,
      branchId: 0,
      pregnancyNo: 0,
      medicalHistoryMasterId: 0,
      patientId: this.currentPatientId,
      visitId: this.currentVisitId,
      category: i.category,
      name: i.name,
      meddSelectedOption: i.meddSelectedOption,
      meddIsRisk: i.meddIsRisk
    }));
  }
  // Placeholder for base payloads referenced in builder (if needed)
  get examinationReqPayloadBase(): Partial<ExaminationReq> { return {}; }
  get gynaecologyReqPayloadBase(): Partial<GynaecologyReq> { return {}; }
  //endregion
}