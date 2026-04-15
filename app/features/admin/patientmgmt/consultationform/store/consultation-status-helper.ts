import { runInAction } from "mobx";
import { calculateGestationalAge, calculateGestationalAgeFromEDD, calculatePostnatalAge } from "@/calculations/pregnancy";
import type { ConsultationFormStore } from "./consultation-form-store";

export class ConsultationStatusHelper {
  private store: ConsultationFormStore;

  constructor(store: ConsultationFormStore) {
    this.store = store;
  }

  autoSetCategory(data: any) {
    if (this.store.visitForm.visitCategory.value) return;
    const outcome = data.outCome?.toLowerCase();
    if (outcome === "delivery") this.store.visitForm.visitCategory.set("PNC");
    else if (outcome && outcome !== "") this.store.visitForm.visitCategory.set("Others");
    else if (data.lmpDate || data.eddDate || data.scanEDD) this.store.visitForm.visitCategory.set("ANC");
  }

  async updateVisitStatus(force: boolean = false) {
    const cat = this.store.visitForm.visitCategory.value?.toLowerCase() || "";
    runInAction(() => { this.store.isCalculatingStatus = true; });
    try {
      if (cat === "anc") this.prefillGA(force);
      else if (cat === "pnc") this.prefillPNC(force);
    } finally {
      setTimeout(() => { runInAction(() => { this.store.isCalculatingStatus = false; }); }, 300);
    }
  }

  private prefillGA(force: boolean) {
    if (!this.store.pregnancyData) return;
    const cur = this.store.visitForm.status.value.trim();
    if (!(/^\d+w\s\d+d$/.test(cur) || cur === "-" || cur === "") && !force) return;
    const { scanEDD, eddDate, lmpDate } = this.store.pregnancyData;
    const vd = this.store.visitForm.visitDate.value || new Date();
    let ga = scanEDD ? calculateGestationalAgeFromEDD(scanEDD, vd) : (eddDate ? calculateGestationalAgeFromEDD(eddDate, vd) : (lmpDate ? calculateGestationalAge(lmpDate, vd) : ""));
    if (ga && ga !== "-" && ga !== "") this.store.visitForm.status.set(ga);
  }

  private prefillPNC(force: boolean) {
    if (!this.store.pregnancyData) return;
    const cur = this.store.visitForm.status.value.trim();
    if (!(/days?$/.test(cur) || cur === "-" || cur === "") && !force) return;
    const { endDate, outCome } = this.store.pregnancyData;
    if (outCome?.toLowerCase() === "delivery" && endDate) {
      const pnc = calculatePostnatalAge(endDate, this.store.visitForm.visitDate.value || new Date());
      if (pnc && pnc !== "-") this.store.visitForm.status.set(pnc);
    }
  }
}
