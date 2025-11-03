import type { PatientProfileListItem } from "@/domain/patientmgmt/models/patient-profile-model";
import { DataState } from "@/ui/utils/data-state";
import { makeAutoObservable } from "mobx";

export class ProfileStore {
  name = "";
  phonePrimary = "";
  phoneSecondary = "";
  whatsappNumber = "";
  email = "";
  dob = "";
  age = "";
  height = "";
  weight = "";
  occupation = "";
  addressLine1 = "";
  addressLine2 = "";
  city = "";
  pincode = "";
  state = "";
  country = "";
  hospitalName = "";
  bloodGroup = "";
  consultingIncharge = "";
  menstrualCycle = "";
  pregnancyStatus = "";
  allergies = "";
  risks = "";
  planOfManagement = "";
  comments = "";
  profilePic: File | null = null;

  profileDetailState: DataState<PatientProfileListItem> = DataState.init();

  constructor() {
    makeAutoObservable(this);
  }

  async loadProfile(patientId: number) {
  try {
    this.profileDetailState = DataState.loading();
    const response = await fetch(`/api/patients/${patientId}`);
    const data = await response.json();

    Object.assign(this, data);
    this.profileDetailState = DataState.success(data);
  } catch (err: any) {
    console.warn("Profile load failed, using empty data:", err);
    this.profileDetailState = DataState.success({}); 
  }
}
  updateField(field: string, value: string) {
    (this as any)[field] = value;
  }
  reset() {
    Object.assign(this, new ProfileStore());
  }
}


