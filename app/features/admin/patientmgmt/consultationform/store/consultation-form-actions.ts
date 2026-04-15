import { action, makeObservable, reaction, runInAction } from "mobx";
import { errorToast } from "@/ui/components/toast";
import { logger } from "@/core/utils/logger";
import { DEFAULT_ONLINE_BRANCH_NAME } from "@/domain/facilitymgmt/constants/branch-const";
import dayjs from "dayjs";
import type { ConsultationFormStore } from "./consultation-form-store";
import type { ConsultationRecord } from "../model";

export class ConsultationFormActions {
  private store: ConsultationFormStore;

  constructor(store: ConsultationFormStore) {
    this.store = store;
    makeObservable(this, {
      enterAddMode: action,
      enterEditMode: action,
      exitFormMode: action,
      populateForm: action,
      resetForm: action,
      startRelatedVisit: action
    });
  }

  init() {
    this.setupReactions();
    this.loadBranchOptions();
  }

  private setupReactions() {
    reaction(() => this.store.visitForm.doctorNotes.value, (val) => {
      if (!val || (!val.trim() && this.store.visitForm.visibleToPatient.value)) this.store.visitForm.visibleToPatient.set(false);
    });
    reaction(() => this.store.visitForm.visitDate.value, () => {
      if (this.store.isAddMode) this.store.statusHelper.updateVisitStatus();
    });
    reaction(() => this.store.visitForm.visitCategory.value, (cat) => {
      if (this.store.isAddMode) this.store.statusHelper.updateVisitStatus(true);
      if (cat?.toLowerCase() === "others") this.store.visitForm.status.set("");
    });
  }

  async loadBranchOptions() {
    await this.store.branchStore.loadBranchOptions();
    if (!this.store.isEditMode) {
      const online = this.store.branchStore.branchOptions.find(b => b.name.toLowerCase() === DEFAULT_ONLINE_BRANCH_NAME);
      if (online) runInAction(() => {
        this.store.visitForm.branch.set(parseInt(online.branchId));
        this.store.visitForm.branchName.set(online.branchId);
      });
    }
  }

  enterAddMode(params?: { visitCategory?: string; parentVisitId?: string }) {
    this.store.mode = "add";
    this.store.editingConsultationId = null;
    this.store.activeTab = 'form';
    this.resetForm();
    this.store.nextAppointment.updateValidators(this.store.mode);
    if (this.store.currentPatientId) {
      this.store.dataLoader.fetchVisitNumber(this.store.currentPatientId);
      if (params?.visitCategory) this.store.visitForm.visitType.set(params.visitCategory);
      if (params?.parentVisitId) this.store.parentVisitId = parseInt(params.parentVisitId) || 0;
      if (this.store.pregnancyData) this.store.statusHelper.autoSetCategory(this.store.pregnancyData);
    }
  }

  enterEditMode(id: string) {
    if (!this.store.currentPatientId) { errorToast("Patient ID not found"); return; }
    const consultation = this.store.allConsultations.find(c => c.visitHistoryId === Number(id) || c.visitId === Number(id));
    if (!consultation || !consultation.visitId) { errorToast("Consultation not found or invalid data"); return; }
    this.store.mode = "edit";
    this.store.editingConsultationId = String(consultation.visitHistoryId || consultation.visitId);
    this.store.activeTab = 'form';
    this.store.nextAppointment.updateValidators(this.store.mode);
    this.store.dataLoader.loadConsultationByVisitId(this.store.currentPatientId, consultation.visitId);
  }

  exitFormMode() {
    this.store.mode = "view";
    this.store.editingConsultationId = null;
    this.resetForm();
    this.store.nextAppointment.updateValidators(this.store.mode);
  }

  startRelatedVisit(parent: ConsultationRecord, category: string) {
    this.store.mode = "add";
    this.store.editingConsultationId = null;
    this.store.activeTab = 'form';
    this.resetForm();
    this.store.parentVisitId = parent.parentVisitId || parent.visitId || 0;
    this.store.visitForm.visitType.set(category);
    this.store.visitForm.visitCategory.set(parent.visitType || "Others");
    this.store.nextAppointment.updateValidators(this.store.mode);
    this.store.statusHelper.updateVisitStatus(true);
  }

  populateForm(c: ConsultationRecord) {
    this.store.visitForm.populate(c);
    this.store.labsScans.populate(c);
    this.store.nextAppointment.populate(c);
    this.store.prescriptionStore.loadPrescriptions(c.prescriptions || []);
    if (c.investigations?.length) {
      this.store.labsScans.labTests.set(c.investigations.map(i => i.test).filter(Boolean).join(', '));
      this.store.labsScans.scansImaging.set(c.investigations.map(i => i.scans).filter(Boolean).join(', '));
      this.store.labsScans.investigationId = c.investigations[0]?.id || null;
    }
    this.store.parentVisitId = c.parentVisitId || 0;
    if (c.branchId) {
      const b = this.store.branchStore.branchOptions.find(o => Number(o.branchId) === c.branchId);
      if (b) this.store.visitForm.branchName.set(b.name);
    }
    this.store.form.captureInitialState();
  }

  resetForm() {
    this.store.visitForm.reset();
    this.store.labsScans.reset();
    this.store.nextAppointment.reset();
    this.store.prescriptionStore.clearPrescriptions();
    this.store.parentVisitId = 0;
    this.store.fallbackApptId = null;
    this.loadBranchOptions();
    this.store.form.captureInitialState();
  }

  get isReadOnly() {
    if (!this.store.isEditMode || !this.store.visitForm.visitDate.value) return false;
    const datePart = dayjs(this.store.visitForm.visitDate.value).format("YYYY-MM-DD");
    const vTime = this.store.visitForm.visitTime.value;
    const dt = vTime ? dayjs(`${datePart}T${dayjs(vTime, "hh:mm A").format("HH:mm")}`) : dayjs(datePart);
    return dt.isValid() && dayjs().diff(dt, "hour") >= 24;
  }
}
