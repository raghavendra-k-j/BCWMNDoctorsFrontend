// features/patient/profile/store.tsx
import { makeObservable, observable, action, runInAction } from "mobx";
import type { PatientData } from "@/domain/patients/profile/models/patientmodel";
import { fetchPatientData } from "@/domain/patients/profile/services/patientservices";

export class PatientProfileStore {
  patient: PatientData | null = null;
  loading = false;
  error: string | null = null;

  constructor() {
    makeObservable(this, {
      patient: observable,
      loading: observable,
      error: observable,
      fetchPatientProfile: action,
    });
  }

  async fetchPatientProfile(email: string) {
    this.loading = true;
    this.error = null;
    try {
      const data = await fetchPatientData(email);
      runInAction(() => {
        this.patient = data;
      });
    } catch (err) {
      runInAction(() => {
        this.error = "Failed to load patient profile";
        console.error("Error fetching patient data:", err);
      });
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}
