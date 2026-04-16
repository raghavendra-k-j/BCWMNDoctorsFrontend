import { runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { errorToast } from "@/ui/components/toast";
import { toAppError } from "@/core/error/app-error-factory";
import { fetchConsultationByVisitId } from "../../api/visithistoryapi/services";
import { GynacService } from "../../api/services/gynac-services/services";
import { getObstetricSummary } from "@/features/common/obs-history/api/services/services";
import { generateConsultationPrintHTML } from "../print-utils";
import { isMobileDevice } from "@/features/meeting/core/device-specs";
import { printWithIframe } from "@/features/shared/utils/print-iframe-helper";
import { getDrugAllergies } from "@/domain/medical-history/services/drug-allergies-service";
import dayjs from "dayjs";
import type { ConsultationFormStore } from "./consultation-form-store";

export class ConsultationPrinter {
  private store: ConsultationFormStore;

  constructor(store: ConsultationFormStore) {
    this.store = store;
  }

  async printSingle(visitId: number) {
    if (!this.store.currentPatientId) { errorToast("Patient ID missing"); return; }
    runInAction(() => { this.store.loadState = DataState.loading(); });
    try {
      const res = await fetchConsultationByVisitId(this.store.currentPatientId, visitId);
      if (res.isError()) { this.handleError(res.error); return; }
      await this.executePrint([res.data!]);
    } catch (e) { this.handleError(e); }
  }

  async printBatch() {
    const ids = Array.from(this.store.listStore.selectedItems);
    if (!ids.length || !this.store.currentPatientId) return;
    runInAction(() => { this.store.loadState = DataState.loading(); });
    try {
      const results = await Promise.all(ids.map(id => fetchConsultationByVisitId(this.store.currentPatientId!, id as number)));
      const items = results.filter(r => r.isData()).map(r => r.getData());
      if (!items.length) { errorToast("No valid consultations found"); runInAction(() => this.store.loadState = DataState.data(undefined)); return; }
      await this.executePrint(items);
    } catch (e) { this.handleError(e); }
  }

  private async executePrint(items: any[]) {
    const pRes = await GynacService.getPatientDetails(this.store.currentPatientId!);
    if (!pRes.isData()) { errorToast("Patient details missing, print failed"); runInAction(() => this.store.loadState = DataState.data(undefined)); return; }
    const obsRes = await getObstetricSummary(this.store.currentPatientId!);
    const obs = obsRes.isData() ? obsRes.getData() : null;
    const drugAllergiesRes = await getDrugAllergies(this.store.currentPatientId!);
    const drugAllergies = drugAllergiesRes.isData() ? drugAllergiesRes.getData() : null;

    const patientData = pRes.getData();
    if (patientData) {
      (patientData as any).drugAllergies = drugAllergies;
    }

    runInAction(() => this.store.loadState = DataState.data(undefined));
    const now = new Date(), dt = dayjs(now).format('DD-MM-YY, h:mm A'), d = dayjs(now).format('DD-MM-YY');
    const html = generateConsultationPrintHTML(items, patientData, obs, dt, d, this.store.sessionStore.currentUser?.fullName || "", this.store.appStore.logoPath, isMobileDevice());
    if (html) printWithIframe(html);
    else errorToast("Print template generation failed");
  }

  private handleError(e: any) {
    const err = toAppError(e);
    runInAction(() => { this.store.loadState = DataState.error(err); });
    errorToast(err.message, { description: err.description });
  }
}
