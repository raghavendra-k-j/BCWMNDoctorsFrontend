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

  constructor() {
    makeAutoObservable(this);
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

export const medicalHistoryStore = new MedicalHistoryStore();
