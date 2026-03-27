import { makeObservable, observable, runInAction, computed, action, reaction } from "mobx";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { toast } from "sonner";
import type { VisitItem } from "@/features/admin/patient-detail/profile/anc/store";

import {
  validateVisitType,
  validateSeenBy,
  validateWeight,
  validateBpSystolic,
  validateBpDiastolic,
  validatePulse,
  validateGestAgeWeeks,
  validateGestAgeDays,
  validateSfh,
  validatePresentation,
  validateFetalHeart,
  validateComplaints,
  validateRisks,
  validatePlanOfManagement,
  validateDoctorNotes,
  validateTests,
  validateScans,
  validatePrescriptions,
  validateNextVisitDate,
  validateAmountToCollect
} from "@/domain/validation/anc-validations";
import type { SessionStore } from "@/features/session/store";
import { errorToast } from "@/ui/components/toast";

export class AncAddStore {
  // Visit Details
  visitType = new InputValue<string>("");
  visitDate = new InputValue<Date | null>(new Date());
  seenBy = new InputValue<string>("");

  // Vitals
  weight = new InputValue<string>("");
  bpSystolic = new InputValue<string>("");
  bpDiastolic = new InputValue<string>("");
  pulse = new InputValue<string>("");
  gestAgeWeeks = new InputValue<string>("");
  gestAgeDays = new InputValue<string>("");
  sfh = new InputValue<string>("");

  // Clinical Findings
  presentation = new InputValue<string>("");
  fetalHeart = new InputValue<string>("");
  complaints = new InputValue<string>("");
  risks = new InputValue<string>("");
  planOfManagement = new InputValue<string>("");
  doctorNotes = new InputValue<string>("");

  // Investigations
  tests = new InputValue<string>("");
  scans = new InputValue<string>("");
  prescriptions = new InputValue<string>("");

  // Follow-up & Billing
  nextVisitDate = new InputValue<Date | null>(null);
  amountToCollect = new InputValue<string>("");

  // State Management
  submitState: DataState<void> = DataState.init();
  initDataLoadState: DataState<void> = DataState.init();
  editData: VisitItem | null = null;
  sessionStore: SessionStore;

  // Unsaved Changes Tracking
  private initialFormState: Record<string, any> = {};
  hasFormBeenTouched = false;

  constructor(sessionStore: SessionStore) {
    this.sessionStore = sessionStore;
    makeObservable(this, {
      submitState: observable.ref,
      initDataLoadState: observable.ref,
      editData: observable,
      hasFormBeenTouched: observable,
      hasUnsavedChanges: computed,
      markAsSaved: action,
      markAsTouched: action,
    });
    this.initFormSchema();
    this.setupChangeTracking();
  }

  /**
   * Setup automatic change tracking
   */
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

  /**
   * Computed property to check if there are unsaved changes
   */
  get hasUnsavedChanges(): boolean {
    // If form hasn't been touched, no unsaved changes
    if (!this.hasFormBeenTouched) {
      return false;
    }

    // If currently submitting, no need to block
    if (this.submitState.isLoading) {
      return false;
    }

    // Check if any field has changed from its initial value
    const currentState = this.getFormState();
    return Object.keys(currentState).some(
      key => {
        const current = currentState[key];
        const initial = this.initialFormState[key];

        // Handle Date objects specially
        if (current instanceof Date && initial instanceof Date) {
          return current.getTime() !== initial.getTime();
        }

        return current !== initial;
      }
    );
  }

  /**
   * Get current form state as a plain object
   */
  private getFormState(): Record<string, any> {
    return {
      visitType: this.visitType.value,
      visitDate: this.visitDate.value,
      seenBy: this.seenBy.value,
      weight: this.weight.value,
      bpSystolic: this.bpSystolic.value,
      bpDiastolic: this.bpDiastolic.value,
      pulse: this.pulse.value,
      gestAgeWeeks: this.gestAgeWeeks.value,
      gestAgeDays: this.gestAgeDays.value,
      sfh: this.sfh.value,
      presentation: this.presentation.value,
      fetalHeart: this.fetalHeart.value,
      complaints: this.complaints.value,
      risks: this.risks.value,
      planOfManagement: this.planOfManagement.value,
      doctorNotes: this.doctorNotes.value,
      tests: this.tests.value,
      scans: this.scans.value,
      prescriptions: this.prescriptions.value,
      nextVisitDate: this.nextVisitDate.value,
      amountToCollect: this.amountToCollect.value,
    };
  }

  /**
   * Save initial form state snapshot
   */
  private saveInitialFormState() {
    const state = this.getFormState();
    // Deep clone dates to avoid reference issues
    this.initialFormState = {
      ...state,
      visitDate: state.visitDate ? new Date(state.visitDate) : null,
      nextVisitDate: state.nextVisitDate ? new Date(state.nextVisitDate) : null,
    };
    this.hasFormBeenTouched = false;
  }

  /**
   * Mark form as touched (when user starts editing)
   */
  markAsTouched() {
    this.hasFormBeenTouched = true;
  }

  /**
   * Mark form as saved (after successful submit or when user confirms leaving)
   */
  markAsSaved() {
    this.hasFormBeenTouched = false;
    this.saveInitialFormState();
  }

  initFormSchema() {
    this.visitType.validator = validateVisitType;
    this.visitDate.validator = (value) => null;
    this.seenBy.validator = validateSeenBy;
    this.weight.validator = validateWeight;
    this.bpSystolic.validator = validateBpSystolic;
    this.bpDiastolic.validator = validateBpDiastolic;
    this.pulse.validator = validatePulse;
    this.gestAgeWeeks.validator = validateGestAgeWeeks;
    this.gestAgeDays.validator = validateGestAgeDays;
    this.sfh.validator = validateSfh;
    this.presentation.validator = validatePresentation;
    this.fetalHeart.validator = validateFetalHeart;
    this.complaints.validator = validateComplaints;
    this.risks.validator = validateRisks;
    this.planOfManagement.validator = validatePlanOfManagement;
    this.doctorNotes.validator = validateDoctorNotes;
    this.tests.validator = validateTests;
    this.scans.validator = validateScans;
    this.prescriptions.validator = validatePrescriptions;

    // ✅ Wrap validator to match expected InputValue type
    this.nextVisitDate.validator = (value) =>
      validateNextVisitDate({ value, required: false });

    this.amountToCollect.validator = validateAmountToCollect;
  }

  get isEdit() {
    return this.editData !== null;
  }

  loadEditData(data: VisitItem) {
    runInAction(() => {
      this.editData = data;
      this.visitType.value = data.visit_type || "";
      this.visitDate.value = data.visit_date ? new Date(data.visit_date) : new Date();
      this.seenBy.value = this.sessionStore.adminUser.fullName;
      this.weight.value = data.weight?.toString() || "";
      this.bpSystolic.value = data.bp?.split("/")[0] || "";
      this.bpDiastolic.value = data.bp?.split("/")[1] || "";
      this.pulse.value = data.pulse?.toString() || "";
      this.gestAgeWeeks.value = data.gest_age_weeks?.toString() || "";
      this.gestAgeDays.value = data.gest_age_days?.toString() || "";
      this.sfh.value = data.sfh || "";
      this.presentation.value = data.presentation || "";
      this.fetalHeart.value = data.fetal_heart || "";
      this.complaints.value = data.complaints || "";
      this.risks.value = data.risks || "";
      this.planOfManagement.value = data.plan_of_management || "";
      this.doctorNotes.value = data.doctor_notes || "";
      this.tests.value = data.tests || "";
      this.scans.value = data.scans || "";
      this.prescriptions.value = data.prescriptions || "";
      this.nextVisitDate.value = data.next_visit ? new Date(data.next_visit) : null;
      this.amountToCollect.value = data.amount_to_collect?.toString() || "";

      // Save initial state after loading
      this.saveInitialFormState();
    });
  }

  resetForm() {
    runInAction(() => {
      this.editData = null;
      this.visitType.value = "";
      this.visitType.error = undefined;
      this.visitDate.value = new Date();
      this.visitDate.error = undefined;
      this.seenBy.value = this.sessionStore.adminUser.fullName;
      this.seenBy.error = undefined;
      this.weight.value = "";
      this.weight.error = undefined;
      this.bpSystolic.value = "";
      this.bpSystolic.error = undefined;
      this.bpDiastolic.value = "";
      this.bpDiastolic.error = undefined;
      this.pulse.value = "";
      this.pulse.error = undefined;
      this.gestAgeWeeks.value = "";
      this.gestAgeWeeks.error = undefined;
      this.gestAgeDays.value = "";
      this.gestAgeDays.error = undefined;
      this.sfh.value = "";
      this.sfh.error = undefined;
      this.presentation.value = "";
      this.presentation.error = undefined;
      this.fetalHeart.value = "";
      this.fetalHeart.error = undefined;
      this.complaints.value = "";
      this.complaints.error = undefined;
      this.risks.value = "";
      this.risks.error = undefined;
      this.planOfManagement.value = "";
      this.planOfManagement.error = undefined;
      this.doctorNotes.value = "";
      this.doctorNotes.error = undefined;
      this.tests.value = "";
      this.tests.error = undefined;
      this.scans.value = "";
      this.scans.error = undefined;
      this.prescriptions.value = "";
      this.prescriptions.error = undefined;

      // ✅ Reset Date properly
      this.nextVisitDate.value = null;
      this.nextVisitDate.error = undefined;

      this.amountToCollect.value = "";
      this.amountToCollect.error = undefined;

      // Save initial state after resetting
      this.saveInitialFormState();
    });
  }

  validateForm(): boolean {
    const fields = [
      this.visitType,
      this.seenBy,
      this.weight,
      this.bpSystolic,
      this.bpDiastolic,
      this.pulse,
      this.gestAgeWeeks,
      this.gestAgeDays,
      this.sfh,
      this.presentation,
      this.fetalHeart,
      this.complaints,
      this.risks,
      this.planOfManagement,
      this.doctorNotes,
      this.tests,
      this.scans,
      this.prescriptions,
      this.nextVisitDate,
      this.amountToCollect
    ];

    const isValid = validateInputValues(fields);
    if (!isValid) {
      errorToast("Please fix the errors in the form");
      return false;
    }
    return true;
  }

  async submit(onSuccess: () => void) {
    if (!this.validateForm()) return;

    try {
      runInAction(() => {
        this.submitState = DataState.loading();
      });

      await new Promise((res) => setTimeout(res, 1000));

      const formData = {
        visitType: this.visitType.value,
        visitDate: this.visitDate.value ? this.visitDate.value.toISOString() : null,
        seenBy: this.seenBy.value,
        weight: this.weight.value,
        bpSystolic: this.bpSystolic.value,
        bpDiastolic: this.bpDiastolic.value,
        pulse: this.pulse.value,
        gestAgeWeeks: this.gestAgeWeeks.value,
        gestAgeDays: this.gestAgeDays.value,
        sfh: this.sfh.value,
        presentation: this.presentation.value,
        fetalHeart: this.fetalHeart.value,
        complaints: this.complaints.value,
        risks: this.risks.value,
        planOfManagement: this.planOfManagement.value,
        doctorNotes: this.doctorNotes.value,
        tests: this.tests.value,
        scans: this.scans.value,
        prescriptions: this.prescriptions.value,
        nextVisitDate: this.nextVisitDate.value
          ? this.nextVisitDate.value.toISOString()
          : null,
        amountToCollect: this.amountToCollect.value
      };

      console.log("✅ Submitted ANC Visit:", formData);

      runInAction(() => {
        this.submitState = DataState.data(undefined);
      });

      const message = this.isEdit
        ? "ANC visit updated successfully"
        : "ANC visit created successfully";
      toast.success(message);

      // Mark as saved before calling onSuccess
      this.markAsSaved();
      onSuccess();
    } catch (error) {
      console.error(error);
      const appError = toAppError(error);
      runInAction(() => {
        this.submitState = DataState.error(appError);
      });
      toast.error(appError.message, {
        description: appError.description
      });
    }
  }
}