import {
  makeObservable,
  observable,
  runInAction,
  computed,
  action,
  reaction
} from "mobx";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import { toast } from "sonner";
import type { VisitItem } from "../store";
import { VisitStorage } from "../store";

import {
  validateVisitType,
  validateSeenBy,
  validateWeight,
  validateBpSystolic,
  validateBpDiastolic,
  validatePulse,
 
 validateVisitAfterDate,

} from "@/domain/validation/anc-validations";
import type { SessionStore } from "@/features/session/store";

export class AncAddStore {
  // Visit Details
  visitType = new InputValue<string>("");
  visitNumber = new InputValue<string>("");
  visitDate = new InputValue<Date | null>(new Date());
  visitTime = new InputValue<string>("");
  seenBy = new InputValue<string>("");

  // Obstetric History
  lmp = new InputValue<Date | null>(null);
  para = new InputValue<string>("");
  contraception = new InputValue<string>("");
  papSmearDone = new InputValue<string>("");
  lastPapSmearDate = new InputValue<Date | null>(null);
  papSmearResult = new InputValue<string>("");
  hpvTestDone = new InputValue<string>("");
  lastHpvTestDate = new InputValue<Date | null>(null);
  hpvResult = new InputValue<string>("");
  previousSmear = new InputValue<string>("");
  menstrualCycles = new InputValue<string>("");
  
  // Menstrual Pattern
  menstrualPattern = new InputValue<string>("");
  menarcheAge = new InputValue<string>("");
  flow = new InputValue<string>("");
  cycleLength = new InputValue<string>("");
  bleedingDuration = new InputValue<string>("");
  painWithPeriods = new InputValue<string>("");
  interMenstrualBleeding = new InputValue<string>("");

  // Presenting Complaints Additional
  micturition = new InputValue<string>("");
  micturitionComments = new InputValue<string>("");
  bowels = new InputValue<string>("");
  bowelsComments = new InputValue<string>("");
  complaints = new InputValue<string>("");

  // Physical Examinations
  height = new InputValue<string>("");
  weight = new InputValue<string>("");
  bmi = new InputValue<string>("");
  pallor = new InputValue<string>("");
  goiter = new InputValue<string>("");
  pulse = new InputValue<string>("");
  bpSystolic = new InputValue<string>("");
  bpDiastolic = new InputValue<string>("");
  cvs = new InputValue<string>("");
  breasts = new InputValue<string>("");
  rs = new InputValue<string>("");
  pa = new InputValue<string>("");

  // VE
  veVV = new InputValue<string>("");
  cervix = new InputValue<string>("");
  uterus = new InputValue<string>("");
  adnexa = new InputValue<string>("");

  // Clinical Assessment
  impression = new InputValue<string>("");
  risks = new InputValue<string>("");
  doctorNotes = new InputValue<string>("");

  // Investigations
  labTest = new InputValue<string>("");
  scans = new InputValue<string>("");
  prescriptions = new InputValue<string>("");
  followUpDate = new InputValue<Date | null>(null);
  amountToCollect = new InputValue<string>("");

  // Follow-up & Billing
  nextVisitDate = new InputValue<Date | null>(null);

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
      markAsTouched: action
    });
    this.initFormSchema();
    this.setupChangeTracking();
    this.setupBmiCalculation();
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
      prescriptions: this.prescriptions.value,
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
      // followUpDate: this.nextVisitDate.value
      followUpDate: this.followUpDate.value

    };
  }

  private saveInitialFormState() {
    const state = this.getFormState();
    this.initialFormState = {
      ...state,
      visitDate: state.visitDate ? new Date(state.visitDate) : null,
      nextVisitDate: state.nextVisitDate ? new Date(state.nextVisitDate) : null,
      lmp: state.lmp ? new Date(state.lmp) : null,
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

  initFormSchema() {
    this.visitDate.validator = (value) => null;
    this.seenBy.validator = validateSeenBy;
    this.weight.validator = validateWeight;
    this.bpSystolic.validator = validateBpSystolic;
    this.bpDiastolic.validator = validateBpDiastolic;
    this.pulse.validator = validatePulse;
    //  this.followUpDate.validator = validateNextVisitDate; 
    this.followUpDate.validator = (value) =>
  validateVisitAfterDate(value, this.visitDate.value, "Follow Up Date");

  }

  get isEdit() {
    return this.editData !== null;
  }

  loadEditData(data: VisitItem) {
    runInAction(() => {
      this.editData = data;

      this.visitDate.value = data.visit_date
        ? new Date(data.visit_date)
        : new Date();
      this.seenBy.value = this.sessionStore.adminUser.fullName;

      this.weight.value = data.weight?.toString() || "";
      this.bpSystolic.value = data.bp?.split("/")[0] || "";
      this.bpDiastolic.value = data.bp?.split("/")[1] || "";
      this.pulse.value = data.pulse?.toString() || "";

      this.complaints.value = data.complaints || "";
      this.risks.value = data.risks || "";

      this.nextVisitDate.value = data.next_visit
        ? new Date(data.next_visit)
        : null;
      this.amountToCollect.value = data.amount_to_collect?.toString() || "";

      this.lmp.value = data.lmp ? new Date(data.lmp) : null;
      this.para.value = data.para || "";
      this.contraception.value = data.contraception || "";
      this.previousSmear.value = data.previous_smear || "";
      this.menstrualCycles.value = data.menstrual_cycles || "";

      this.micturition.value = data.micturition || "";
      this.bowels.value = data.bowels || "";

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
      this.prescriptions.value = data.prescriptions || "";
this.followUpDate.value = data.follow_up_date ? new Date(data.follow_up_date) : null;

      this.saveInitialFormState();
    });
  }

  resetForm() {
    runInAction(() => {
      this.editData = null;
      this.visitType.value = "";
      this.visitNumber.value = "";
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
      this.complaints.value = "";
      this.complaints.error = undefined;
      this.risks.value = "";
      this.risks.error = undefined;
      this.doctorNotes.value = "";
      this.doctorNotes.error = undefined;
      this.scans.value = "";
      this.scans.error = undefined;
      this.prescriptions.value = "";
      this.prescriptions.error = undefined;

      this.nextVisitDate.value = null;
      this.nextVisitDate.error = undefined;

      this.amountToCollect.value = "";
      this.amountToCollect.error = undefined;

      this.lmp.value = null;
      this.lmp.error = undefined;
      this.para.value = "";
      this.para.error = undefined;
      this.contraception.value = "";
      this.contraception.error = undefined;
      this.previousSmear.value = "";
      this.previousSmear.error = undefined;
      this.menstrualCycles.value = "";
      this.menstrualCycles.error = undefined;

      this.micturition.value = "";
      this.micturition.error = undefined;
      this.bowels.value = "";
      this.bowels.error = undefined;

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
      this.complaints,
      this.risks,
      this.doctorNotes,
      this.scans,
      this.prescriptions,
      this.nextVisitDate,
      this.amountToCollect
    ];

    const isValid = validateInputValues(fields);
    if (!isValid) {
      toast.error("Please fix the errors in the form");
      return false;
    }
    return true;
  }

  // ✅ UPDATED SUBMIT METHOD - Saves to VisitStorage
  async submit(onSuccess: () => void) {
    if (!this.validateForm()) return;

    try {
      runInAction(() => {
        this.submitState = DataState.loading();
      });

      await new Promise((res) => setTimeout(res, 1000));

      // ✅ Prepare data in correct format matching VisitItem interface
      const formData = {
        visit_type: this.visitType.value || "General Checkup",
        visit_date: this.visitDate.value 
          ? this.visitDate.value.toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        seen_by: this.seenBy.value,
        weight: parseFloat(this.weight.value) || 0,
        bp: `${this.bpSystolic.value}/${this.bpDiastolic.value}`,
        pulse: parseInt(this.pulse.value) || undefined,
        complaints: this.complaints.value,
        risks: this.risks.value,
        doctor_notes: this.doctorNotes.value || undefined,
        next_visit: this.nextVisitDate.value
          ? this.nextVisitDate.value.toISOString().split('T')[0]
          : undefined,
        prescriptions: this.prescriptions.value || undefined,
        scans: this.scans.value || undefined,
        amount_to_collect: parseFloat(this.amountToCollect.value) || undefined,
        
        // Gynac specific fields
        lmp: this.lmp.value ? this.lmp.value.toISOString().split('T')[0] : undefined,
        para: this.para.value || undefined,
        contraception: this.contraception.value || undefined,
        previous_smear: this.previousSmear.value || undefined,
        menstrual_cycles: this.menstrualCycles.value || undefined,
        micturition: this.micturition.value || undefined,
        bowels: this.bowels.value || undefined,
        height: parseFloat(this.height.value) || undefined,
        bmi: parseFloat(this.bmi.value) || undefined,
        pallor: this.pallor.value || undefined,
        goiter: this.goiter.value || undefined,
        cvs: this.cvs.value || undefined,
        breasts: this.breasts.value || undefined,
        rs: this.rs.value || undefined,
        pa: this.pa.value || undefined,
        ve_vv: this.veVV.value || undefined,
        cervix: this.cervix.value || undefined,
        uterus: this.uterus.value || undefined,
        adnexa: this.adnexa.value || undefined,
        impression: this.impression.value || undefined,
        lab_test: this.labTest.value || undefined,

        follow_up_date: this.followUpDate.value
  ? this.followUpDate.value.toISOString().split('T')[0]
  : undefined,

      };

      // ✅ Save to VisitStorage
      if (this.isEdit && this.editData) {
        VisitStorage.update(this.editData.id, formData);
        console.log("✅ Updated gynac visit ID:", this.editData.id);
      } else {
        const newVisit = VisitStorage.add(formData);
        console.log("✅ Created new gynac visit:", newVisit);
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
}