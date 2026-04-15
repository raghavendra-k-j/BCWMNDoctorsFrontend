import { runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";
import { errorToast, loadingToast, successToast, validationErrorToast } from "@/ui/components/toast";
import { createConsultation, updateConsultation } from "../../api/visithistoryapi/services";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";
import { formatLocalDateIso, formatLocalDateTimeIso } from "@/core/utils/date-fmt";
import type { ConsultationFormStore } from "./consultation-form-store";
import type { CreateConsultationRequest, UpdateConsultationRequest, PrescriptionData, InvestigationData } from "../../api/visithistoryapi/model";

export class ConsultationSubmissionHandler {
  private store: ConsultationFormStore;

  constructor(store: ConsultationFormStore) {
    this.store = store;
  }

  async saveConsultation(): Promise<boolean> {
    const success = this.store.isAddMode ? await this.addRecord() : await this.updateRecord();
    if (success && this.store.currentPatientId) await this.store.dataLoader.loadConsultations(this.store.currentPatientId);
    return success;
  }

  private async addRecord(): Promise<boolean> {
    if (!this.validate()) return false;
    runInAction(() => { this.store.submitState = DataState.loading(); });
    const request = this.buildRequest(true);
    let tid: string | number | null = null;
    try {
      tid = loadingToast("Saving consultation...");
      const res = await createConsultation(request as CreateConsultationRequest);
      if (res.isError()) return this.handleError(res.error, tid);
      runInAction(() => { this.store.allConsultations.unshift(res.data!); this.store.submitState = DataState.data(undefined); });
      successToast("Consultation added successfully", { id: tid });
      return true;
    } catch (e) { return this.handleError(e, tid); }
  }

  private async updateRecord(): Promise<boolean> {
    if (!this.store.editingConsultationId || !this.validate()) return false;
    runInAction(() => { this.store.submitState = DataState.loading(); });
    const request = this.buildRequest(false);
    let tid: string | number | null = null;
    try {
      tid = loadingToast("Updating consultation...");
      const res = await updateConsultation(this.store.currentPatientId!, Number(this.store.visitForm.visitNumber.value), request as UpdateConsultationRequest);
      if (res.isError()) return this.handleError(res.error, tid);
      runInAction(() => {
        const idx = this.store.allConsultations.findIndex(c => c.visitHistoryId === res.data!.visitHistoryId);
        if (idx !== -1) this.store.allConsultations[idx] = res.data!;
        this.store.form.captureInitialState();
        this.store.submitState = DataState.data(undefined);
      });
      successToast("Consultation updated successfully", { id: tid });
      this.store.formActions.exitFormMode();
      return true;
    } catch (e) { return this.handleError(e, tid); }
  }

  private validate(): boolean {
    if (this.store.form.validateForm()) return true;
    const errors = Object.values(this.store.form.getErrors()).filter(Boolean) as string[];
    if (errors.length) validationErrorToast(errors);
    else errorToast("Please fix validation errors before saving");
    return false;
  }

  private buildRequest(isAdd: boolean) {
    const apptId = this.store.visitApptStore.optApptDetails?.apptId || this.store.fallbackApptId || null;
    const medId = this.store.visitForm.seenByUserId || 0;
    const request = {
      visitHistoryId: isAdd ? 0 : Number(this.store.editingConsultationId),
      visitId: Number(this.store.visitForm.visitNumber.value) || 0,
      parentVisitId: this.store.parentVisitId,
      visitCategory: this.store.visitForm.visitType.value || "",
      visitType: this.store.visitForm.visitCategory.value || "",
      patientId: this.store.currentPatientId || "",
      doctorId: medId,
      visitDate: formatLocalDateTimeIso(this.store.visitForm.visitDate.value || new Date()),
      symptoms: this.store.visitForm.symptoms.value,
      diagnosis: this.store.visitForm.diagnosis.value,
      complaints: this.store.visitForm.chiefComplaints.value,
      risks: this.store.visitForm.risks.value,
      planOfManagement: this.store.visitForm.planOfManagement.value,
      doctorPrivateNotes: this.store.visitForm.doctorNotes.value,
      visitTime: this.formatTimeTo24h(this.store.visitForm.visitTime.value),
      followUpInstructions: this.store.nextAppointment.instructionsForNextVisit.value || "",
      followUpMode: this.store.nextAppointment.nextVisitMode.value || "",
      followUpUnit: this.store.nextAppointment.followUpType.value || "",
      followUpValue: Number(this.store.nextAppointment.followUpValue.value) || 0,
      followUpDate: this.store.nextAppointment.followUpDate.value ? formatLocalDateIso(this.store.nextAppointment.followUpDate.value) : undefined,
      patientStatus: this.store.visitForm.status.value || "",
      consultationMode: this.store.visitForm.consultationMode.value || "",
      branchId: this.store.visitForm.branch.value || 0,
      prescriptions: this.store.prescriptionStore.getPrescriptionsForAPI(this.store.currentPatientId || undefined, Number(this.store.visitForm.visitNumber.value)).map(p => ({ ...p, doctorId: medId, medIntakeTiming: MedicineTiming.getLabel(p.medIntakeTiming), visitType: this.store.visitForm.visitCategory.value || "Anc" })),
      investigations: this.buildInvestigations(),
      apptId,
      completeAppt: apptId ? this.store.visitApptStore.completeApptOnSave : null,
      paymentStatus: "Pending",
      paymentAmount: 0
    };
    return request;
  }

  private buildInvestigations(): InvestigationData[] {
    const t = this.store.labsScans.labTests.value.trim();
    const s = this.store.labsScans.scansImaging.value.trim();
    return (t || s) ? [{ test: t, scans: s, id: this.store.labsScans.investigationId || null, patientId: this.store.currentPatientId || undefined, doctorId: this.store.visitForm.seenByUserId || 0 }] : [];
  }

  private formatTimeTo24h(t: string): string {
    if (!t) return "";
    const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!m) return t;
    let h = parseInt(m[1], 10);
    const min = m[2], mod = m[3].toUpperCase();
    if (mod === 'PM' && h < 12) h += 12;
    if (mod === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${min}`;
  }

  private handleError(e: any, tid: any) {
    const err = toAppError(e);
    runInAction(() => { this.store.submitState = DataState.error(err); });
    errorToast(err.message, { description: err.description, id: tid });
    return false;
  }
}
