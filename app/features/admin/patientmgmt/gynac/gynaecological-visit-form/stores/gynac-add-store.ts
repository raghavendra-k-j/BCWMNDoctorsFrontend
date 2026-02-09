
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { toast } from "sonner";
import type { DiagnosisFollowUpReq } from "../../api/models/diagnosis-followup-schema";
import type { DiagnosisReq } from "../../api/models/diagnosis-req";
import type { ExaminationReq } from "../../api/models/examination-req";
import type { GynaecologyReq } from "../../api/models/gynaecology-req";
import type { InvestigationReq } from "../../api/models/investigation-req";
import type { MedicalHistoryData } from "../../api/models/medical-history-data";
import type { PrescriptionReq } from "../../api/models/prescription-req";
import { GynacService } from "../../api/services/services";
import { AppointmentDetailsStore } from "../../apptdetails/store";
import { GynacFollowUpStore } from "../../followup/gynac-followup-store";
import { PrescriptionStore } from "../../presciption/prescription-store";
import type { VisitItem } from "../../store";
import { GynacDiagnosisStore, type DiagnosisRow } from "../../tabs/diagnosis/store/gynac-diagnosis-store";
import type { MedicalHistoryDataPayload } from "../../utils/context/gynac-medical-history-context";
import { GynacBranchStore } from "./gynac-branch-store";
import { GynacDataLoader } from "./gynac-data-loader";
import { GynacFormStore } from "./gynac-form-store";
import { logger } from "@/core/utils/logger";
import type { ActiveMeetingStore } from "../../../components/active-meeting/store";

export type { DiagnosisRow };

export class GynacAddStore {

  activeMeetingStore: ActiveMeetingStore;
  sessionStore: SessionStore;

  //region Sub-stores
  formStore: GynacFormStore;
  diagnosisStore: GynacDiagnosisStore;
  followUpStore: GynacFollowUpStore;
  dataLoader: GynacDataLoader;
  prescriptionStore: PrescriptionStore;
  appointmentDetailsStore: AppointmentDetailsStore;
  branchStore: GynacBranchStore;
  //endregion

  //region State & Tracking
  submitState: DataState<void> = DataState.init();
  initDataLoadState: DataState<void> = DataState.init();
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

  // Linked Appointment State
  linkedApptDetails: ApptDetails | null = null;
  linkedApptLoadState: DataState<void> = DataState.init();
  isLinkedApptFromVisit: boolean = false; // True if appointment was already saved with visit (cannot unlink)

  constructor(sessionStore: SessionStore, activeMeetingStore: ActiveMeetingStore) {
    this.sessionStore = sessionStore;
    this.activeMeetingStore = activeMeetingStore;
    this.prescriptionStore = new PrescriptionStore();
    this.appointmentDetailsStore = new AppointmentDetailsStore();
    this.branchStore = new GynacBranchStore();
    this.diagnosisStore = new GynacDiagnosisStore();
    this.dataLoader = new GynacDataLoader(this);
    this.formStore = new GynacFormStore(this);
    this.followUpStore = new GynacFollowUpStore(this.formStore.form, () => this.formStore.visitDate.value);

    makeObservable(this, {
      submitState: observable.ref,
      initDataLoadState: observable.ref,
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
      submit: action,
      resetForm: action,
      loadBranchOptions: action,
      // Linked appointment
      linkedApptDetails: observable.ref,
      linkedApptLoadState: observable.ref,
      isLinkedApptFromVisit: observable,
      linkedApptId: computed,
      hasLinkedAppointment: computed,
      canUnlinkAppointment: computed,
      fetchCurrentMeetingAppt: action,
      clearLinkedAppointment: action,
      setLinkedAppointment: action,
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
  get followUpOption() { return this.followUpStore.followUpOption; }
  get numberOfDays() { return this.followUpStore.numberOfDays; }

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

    try {
      runInAction(() => {
        this.submitState = DataState.loading();
        this.isSubmitting = true;
      });
      const payload = this.formStore.getUpsertPayload();
      let result;
      if (this.isEdit) {
        result = await GynacService.updateVisit(this.currentPatientId, this.currentVisitId.toString(), payload);
      } else {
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
  async loadAppointmentDetails(patientId: string, isEdit: boolean = false) { await this.dataLoader.loadAppointmentDetails(patientId, isEdit); }
  async loadVisitData(patientId: string, visitId: string) { await this.dataLoader.loadVisitData(patientId, visitId); }
  async loadPreviousVisitData(patientId: string, visitId: number) { await this.dataLoader.loadPreviousVisitData(patientId, visitId); }
  async loadMenarcheHeight(patientId: string, visitId: number | string) { await this.dataLoader.loadMenarcheHeight(patientId, visitId); }
  //endregion

  //region Linked Appointment Management
  get linkedApptId(): string | null {
    return this.linkedApptDetails?.apptId ?? null;
  }

  get hasLinkedAppointment(): boolean {
    return this.linkedApptDetails !== null;
  }

  /**
   * Whether the linked appointment can be unlinked.
   * Appointments already saved with the visit cannot be unlinked (only newly linked ones).
   */
  get canUnlinkAppointment(): boolean {
    return this.hasLinkedAppointment && !this.isLinkedApptFromVisit;
  }

  /**
   * Fetch current active meeting's appointment and link it to this visit.
   * Used in both create (auto-fetch) and edit (manual link) modes.
   */
  async fetchCurrentMeetingAppt(): Promise<void> {
    try {
      runInAction(() => {
        this.linkedApptLoadState = DataState.loading();
      });

      // Wait for active meeting store to be loaded
      if (this.activeMeetingStore.dataState.isPending) {
        await this.activeMeetingStore.loadActiveMeeting();
      }

      const apptDetails = this.activeMeetingStore.optNoVisitAppt;

      if (apptDetails) {
        runInAction(() => {
          this.linkedApptDetails = apptDetails;
          this.isLinkedApptFromVisit = false; // Newly linked, can be unlinked
          this.linkedApptLoadState = DataState.data(undefined);
        });
        logger.debug("Linked appointment fetched", apptDetails.apptId);
      } else {
        runInAction(() => {
          this.linkedApptLoadState = DataState.error(
            new AppError({
              message: "No active appointment found for this patient, or appointment already has a linked visit.",
              description: null
            })
          );
        });
      }
    } catch (e) {
      logger.error("Failed to fetch current meeting appointment", e);
      runInAction(() => {
        this.linkedApptLoadState = DataState.error(toAppError(e));
      });
    }
  }

  /**
   * Clear the linked appointment (allows user to unlink if it was a mistake)
   * Only works for newly linked appointments, not ones saved with the visit.
   */
  clearLinkedAppointment(): void {
    if (!this.canUnlinkAppointment) {
      logger.warn("Cannot unlink appointment that was saved with visit");
      return;
    }
    this.linkedApptDetails = null;
    this.linkedApptLoadState = DataState.init();
    logger.debug("Linked appointment cleared");
  }

  /**
   * Set linked appointment directly (used when loading edit data that already has an appointment)
   * @param appt - The appointment details
   * @param fromVisit - If true, this appointment was loaded from existing visit data and cannot be unlinked
   */
  setLinkedAppointment(appt: ApptDetails, fromVisit: boolean = false): void {
    this.linkedApptDetails = appt;
    this.isLinkedApptFromVisit = fromVisit;
    this.linkedApptLoadState = DataState.data(undefined);
    logger.debug("Linked appointment set", appt.apptId, "fromVisit:", fromVisit);
  }
  //endregion

  //region Sub-store delegates (Additions)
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
      visitType: "Gyane"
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