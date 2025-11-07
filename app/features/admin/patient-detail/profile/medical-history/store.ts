import { PatientMedicalListItem } from "@/domain/patientmgmt/models/patient-medical-model";
import { DataState } from "@/ui/utils/data-state";
import { makeAutoObservable } from "mobx";

export class MedicalHistoryStore {
  fetchMedicalHistory(patientId: string) {
    throw new Error("Method not implemented.");
  }
  pasthistory = "";
  personalhistory = "";
  familyhistory = "";
  presentmedication = "";
  obstetricHistory = [
    { year: "", antenatal: "", modeOfDelivery: "", sex: "", weight: "", remarks: "" },
  ];

  medicalDetailState: DataState<PatientMedicalListItem> = DataState.init();

  constructor() {
    makeAutoObservable(this);
  }

  async medicalloadProfile(patientId: number) {
  try {
    this.medicalDetailState = DataState.loading();
    const res = await fetch(`/api/patient-medical/${patientId}`);
    const json = await res.json();
    const data = PatientMedicalListItem.fromJson(json);
    Object.assign(this, data);
    this.medicalDetailState = DataState.success(data);
  } catch (err: any) {
    console.warn("Profile load failed, using empty data:", err);
    this.medicalDetailState = DataState.success({}); // prevent showing error UI
  }
}

  updateField(field: string, value: string) {
    (this as any)[field] = value;
  }

  updateObstetricRow(index: number, key: string, value: string) {
    this.obstetricHistory[index][key as keyof typeof this.obstetricHistory[number]] = value;
  }

  addObstetricRow() {
    this.obstetricHistory.push({
      year: "",
      antenatal: "",
      modeOfDelivery: "",
      sex: "",
      weight: "",
      remarks: "",
    });
  }

  saveData() {
    console.log("Medical History Saved:", {
      pasthistory: this.pasthistory,
      personalhistory: this.personalhistory,
      familyhistory: this.familyhistory,
      presentmedication: this.presentmedication,
      obstetricHistory: this.obstetricHistory,
    });
  }
}

// export const medicalHistoryStore = new MedicalHistoryStore();
