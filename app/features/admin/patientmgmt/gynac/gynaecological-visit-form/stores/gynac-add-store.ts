import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import dayjs from "dayjs";
import type { SessionStore } from "@/features/session/store";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";
import i18n from "@/i18n/i18n";
import { gynecologyNamespace, medHistoryNamespace } from "@/i18n/namespaces";
import type { VisitApptStore } from "../../../components/visit-appt/store";
import type { MedicalHistoryDataStore } from "../../../medical-history/store";
import type { DiagnosisFollowUpReq } from "../../../api/models/gynac-models/diagnosis-followup-schema";
import type { DiagnosisReq } from "../../../api/models/gynac-models/diagnosis-req";
import type { ExaminationReq } from "../../../api/models/gynac-models/examination-req";
import type { GynaecologyReq } from "../../../api/models/gynac-models/gynaecology-req";
import type { InvestigationReq } from "../../../api/models/gynac-models/investigation-req";
import type { PrescriptionReq } from "../../../api/models/gynac-models/prescription-req";
import { GynacFollowUpStore } from "../../followup/gynac-followup-store";
import { PrescriptionStore } from "../../presciption/prescription-store";
import { buildDataProviders } from "../../../medical-history/utils";
import type { VisitItem } from "../../store";
import { GynacDiagnosisStore, type DiagnosisRow } from "../../tabs/diagnosis/store/gynac-diagnosis-store";
import { GynacBranchStore } from "./gynac-branch-store";
import { GynacDataLoader } from "./gynac-data-loader";
import { GynacFormStore } from "./gynac-form-store";
import { errorToast, successToast, validationErrorToast, warningToast } from "@/ui/components/toast";
import { DEFAULT_ONLINE_BRANCH_NAME } from "@/domain/facilitymgmt/constants/branch-const";
import { GynacService } from "../../../api/services/gynac-services/services";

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
  currentPatientId: string = "";
  currentVisitId: number = 0;
  //added parentVisitId for follow-up and triage visit 7-3-2026
  parentVisitId: number | null = null;
  visitHeaderId: number = 0;
  gyneVisitId: number = 0;
  visitExaminationId: number = 0;
  investigationIds: Map<number, number> = new Map();
  previousVisitData: any | null = null;
  isSubmitting: boolean = false;
  isSavedSuccessfully: boolean = false;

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
      currentVisitId: observable,
      parentVisitId: observable,
      investigationIds: observable,
      previousVisitData: observable.ref,
      isEdit: computed,
      hasUnsavedChanges: computed,
      activeDiagnoses: computed,
      diagnosisRows: computed,
      isSubmitting: observable,
      isSavedSuccessfully: observable,
      clearSubmitError: action,
      submit: action,
      resetForm: action,
      loadBranchOptions: action,
    });

    this.setupChangeTracking();
    this.loadBranchOptions();
  }

  //region Common Getters (Proxying)
  get form() { return this.formStore.form; }
  get isEdit() { return this.editData !== null; }
  get isReadOnly() {
    if (!this.isEdit || !this.formStore.visitDate.value) return false;

    const visitDate = this.formStore.visitDate.value;
    const visitTime = this.formStore.visitTime.value;

    const dateStr = dayjs(visitDate).format('YYYY-MM-DD');
    const dateTimeStr = visitTime ? `${dateStr}T${visitTime}` : dateStr;
    const visitDateTime = dayjs(dateTimeStr);

    if (!visitDateTime.isValid()) return false;

    const now = dayjs();
    const diff = now.diff(visitDateTime, 'hour', true);
    return diff >= 24;
  }
  get branchOptions() { return this.branchStore.branchOptions; }
  get diagnosisRows() { return this.diagnosisStore.diagnosisRows; }
  get activeDiagnoses() { return this.diagnosisStore.activeDiagnoses; }
  get advice() { return this.followUpStore.advice; }
  get followUpDate() { return this.followUpStore.followUpDate; }
  get nextVisitMode() { return this.followUpStore.nextVisitMode; }
  get isInPerson() { return this.followUpStore.isInPerson; }
  get isOnline() { return this.followUpStore.isOnline; }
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
  clearSubmitError() {
    runInAction(() => {
      if (this.submitState.isError) {
        this.submitState = DataState.init();
      }
    });
  }

  async submit(onSuccess: () => void | Promise<void>) {
    logger.debug("Submitting gynac visit");
    this.clearSubmitError();
    const isFormValid = this.form.validateForm();
    const errorMessages: string[] = [];

    if (!isFormValid) {
      const errors = this.form.getErrors();
      errorMessages.push(...(Object.values(errors).filter(Boolean) as string[]));
    }

    // Menarche age warning (If <9 or >15, show warning but let them save)
    const menarcheWarning = this.formStore.menarcheAgeWarning;
    if (menarcheWarning) {
      warningToast(menarcheWarning);
    }

    // Validate diagnosis rows - ensure all added rows have a diagnosis name
    if (this.diagnosisStore.diagnosisRows.length > 0) {
      const emptyRows = this.diagnosisStore.diagnosisRows.filter(row => !row.diagnosis?.trim());
      if (emptyRows.length > 0) {
        runInAction(() => {
          emptyRows.forEach(row => { row.error = i18n.t(`${gynecologyNamespace}:validation.diagnosis.required`); });
        });
        errorMessages.push(i18n.t(`${gynecologyNamespace}:validation.diagnosis.missing_in_capture`));
      } else {
        runInAction(() => {
          this.diagnosisStore.diagnosisRows.forEach(row => { row.error = undefined; });
        });
      }
    }

    if (this.diagnosisStore.hasAdviceErrors) {
      errorMessages.push(i18n.t(`${gynecologyNamespace}:validation.diagnosis.advice_range`));
    }

    if (this.prescriptionStore.hasPrescriptionErrors) {
      errorMessages.push(...this.prescriptionStore.getPrescriptionErrorMessages());
    }

    const emptyCategories = this.medicalHistoryStore.getEmptySelectionCategories();
    const unresolvedVoiceCategories = this.medicalHistoryStore.getUnresolvedVoiceCategories();
    if (unresolvedVoiceCategories.length > 0) {
      unresolvedVoiceCategories.forEach(name => {
        errorMessages.push(
          i18n.t("unresolvedVoiceToast", { ns: medHistoryNamespace, sectionName: name })
        );
      });
    }

    const filteredEmptyCategories = emptyCategories.filter(name => !unresolvedVoiceCategories.includes(name));
    if (filteredEmptyCategories.length > 0) {
      filteredEmptyCategories.forEach(name => {
        errorMessages.push(
          i18n.t("categoryYesNoItemsToast", { ns: medHistoryNamespace, sectionName: name })
        );
      });
    }

    if (errorMessages.length > 0) {
      validationErrorToast(errorMessages);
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
      runInAction(() => {
        this.submitState = DataState.data(undefined);
        this.isSubmitting = false;
      });
      successToast(this.isEdit ? "Gynac visit updated successfully" : "Gynac visit created successfully");
      this.markAsSaved();
      await onSuccess();
    } catch (error) {
      logger.error("Error submitting gynac visit:", error);
      const appError = toAppError(error);
      runInAction(() => {
        this.submitState = DataState.error(appError);
        this.isSubmitting = false;
      });
      errorToast(appError.message, {
        description: appError.description,
      });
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
    runInAction(() => {
      this.isSavedSuccessfully = true;
      this.form.captureInitialState();
      this.captureBaselineLists();
    });
  }

  private baselineListsSnapshot: string = "";

  private captureBaselineLists() {
    this.baselineListsSnapshot = JSON.stringify({
      prescriptions: this.prescriptionStore.getPrescriptionsForAPI(),
      diagnoses: this.diagnosisStore.diagnosisRows.map(r => ({
        diagnosis: r.diagnosis,
        notes: r.notes.value
      })),
      activeDiagnoses: this.diagnosisStore.activeDiagnoses.map(r => ({
        newNotes: r.newNotes.value,
        action: r.action
      }))
    });
  }

  private get currentListsSnapshot(): string {
    return JSON.stringify({
      prescriptions: this.prescriptionStore.getPrescriptionsForAPI(),
      diagnoses: this.diagnosisStore.diagnosisRows.map(r => ({
        diagnosis: r.diagnosis,
        notes: r.notes.value
      })),
      activeDiagnoses: this.diagnosisStore.activeDiagnoses.map(r => ({
        newNotes: r.newNotes.value,
        action: r.action
      }))
    });
  }

  get hasUnsavedChanges() {
    if (this.isSubmitting || this.isSavedSuccessfully) return false;

    const listsChanged = this.currentListsSnapshot !== this.baselineListsSnapshot;

    return this.form.hasChanges ||
      this.medicalHistoryStore.hasUnsavedChanges ||
      listsChanged;
  }
  private setupChangeTracking() {
    reaction(
      () => this.formStore.stateForChanges,
      () => {
        if (this.isSavedSuccessfully) {
          runInAction(() => {
            this.isSavedSuccessfully = false;
          });
        }
      }
    );
  }
  //endregion

  //region Data Loading
  async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) { await this.dataLoader.loadAppointmentDetails(patientId, isEditMode); }
  async loadVisitData(patientId: string, visitId: string) { await this.dataLoader.loadVisitData(patientId, visitId); }
  async loadPreviousVisitData(patientId: string, visitId: number) { await this.dataLoader.loadPreviousVisitData(patientId, visitId); }
  async loadMenarcheHeight(patientId: string, visitId: number | string) { await this.dataLoader.loadMenarcheHeight(patientId, visitId); }

  setupMedicalHistoryDataProvider() {
    const visitHeaderId = this.isEdit ? this.visitHeaderId!.toString() : null;
    const previousVisitHeaderId = this.previousVisitData?.visitHeaderEntity?.visitHeaderId?.toString() ?? null;
    const dataProviders = buildDataProviders({
      patientId: this.currentPatientId,
      visitCategory: VisitInternalCategory.GYNAE,
      visitHeaderId: visitHeaderId,
      previousVisitHeaderId: previousVisitHeaderId,
      visitId: this.currentVisitId?.toString() ?? null,
      pregnancyEpisodeId: null,
    });
    this.medicalHistoryStore.setDataProvider(dataProviders);
  }
  //endregion

  //region Sub-store delegates (Additions)
  setFollowUpUnit = (unit: string) => this.followUpStore.setFollowUpUnit(unit);
  addDiagnosisRow = (d = "", i = "") => this.diagnosisStore.addDiagnosisRow(d, i);
  removeDiagnosisRow = (id: string) => this.diagnosisStore.removeDiagnosisRow(id);
  removeDiagnosisRowAsync = async (id: string) => await this.diagnosisStore.removeDiagnosisRowAsync(id, this.currentPatientId);
  updateDiagnosisRow = (id: string, f: keyof DiagnosisRow, v: any) => this.diagnosisStore.updateDiagnosisRow(id, f, v);
  updateActiveDiagnosisRow = (id: string, f: keyof DiagnosisRow, v: any) => this.diagnosisStore.updateActiveDiagnosisRow(id, f, v);
  clearAllDiagnoses = () => this.diagnosisStore.clearAllDiagnoses();
  async loadBranchOptions() {
    await this.branchStore.loadBranchOptions();
    if (!this.isEdit) {
      const onlineBranch = this.branchOptions.find(b => b.name.toLowerCase() === DEFAULT_ONLINE_BRANCH_NAME);
      if (onlineBranch) {
        runInAction(() => {
          this.formStore.branchName.set(onlineBranch.branchId);
          this.formStore.branch.set(parseInt(onlineBranch.branchId));
        });
      }
    }
  }

  //region Payload Proxies (for sub-stores or logic)
  /**
   * Combines standard prescriptions and current medications into a single
   * payload for the visit submission.
   */
  get prescriptionReqListPayload(): PrescriptionReq[] {
    // 1. Get standard prescriptions - explicitly marked as NOT current medication
    const standardPrescriptions: PrescriptionReq[] = this.prescriptionStore.prescriptionsList
      .filter(p => !p.isCurrentMedication)
      .map(p => ({
        id: p.id ?? null,
        patientId: this.currentPatientId,
        doctorId: this.sessionStore.adminUser?.userId ? parseInt(this.sessionStore.adminUser.userId) : null,
        visitId: this.currentVisitId || null,
        visitType: "Gynae",
        noteId: null,
        isCurrentMedication: false,
        visitDate: this.visitDate.value ? this.visitDate.value.toISOString() : new Date().toISOString(),
        medName: p.medicineName.value,
        dose: p.dose.value,
        frequency: p.frequency.value,
        duration: p.duration.value,
        instructions: p.instructions.value,
        url: "",
        medIntakeTiming: p.medIntakeTiming.value,
        routeOfAdministration: p.routeOfAdministration.value.trim() || null,
      }));

    // 2. Get current medications from medical history store
    // This call retrieves only medications explicitly marked as current (isCurrentMedication: true)
    const currentMedicationsRaw = this.medicalHistoryStore.prescriptionStore.getData({
      doctorId: this.sessionStore.adminUser?.userId || "",
      patientId: this.currentPatientId,
      visitId: this.currentVisitId?.toString() ?? "",
      visitCategory: VisitInternalCategory.GYNAE.value,
      isCurrentMedication: true,
    });

    // 3. Map to PrescriptionReq format
    const currentMedications: PrescriptionReq[] = currentMedicationsRaw.map(med => ({
      id: med.id ? parseInt(med.id) : null,
      patientId: med.patientId ?? undefined,
      doctorId: med.doctorId ? parseInt(med.doctorId) : null,
      visitId: med.visitId ? parseInt(med.visitId) : null,
      visitType: med.visitType,
      isCurrentMedication: true, // Mandatory flag for API to identify these as current medications
      medName: med.medName,
      dose: med.dose,
      frequency: med.frequency,
      duration: med.duration,
      instructions: med.instructions,
      medIntakeTiming: med.medIntakeTiming
    }));

    // 4. Merge
    return [...standardPrescriptions, ...currentMedications];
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
  get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] { return this.diagnosisStore.getFollowUpPayload(this.currentPatientId, this.currentVisitId, this.isEdit); }
  // Placeholder for base payloads referenced in builder (if needed)
  get examinationReqPayloadBase(): Partial<ExaminationReq> { return {}; }
  get gynaecologyReqPayloadBase(): Partial<GynaecologyReq> { return {}; }
  //endregion
}
