import { makeAutoObservable } from "mobx";

export class ProfileStore {
  registrationNumber = "";
  name = "";
  age = "";
  husbandName = "";
  phone = "";
  address = "";
  lmp = "";
  edd = "";
  scanEdd = "";
  gestationalAge = "";
  bloodGroup = "";
  menstrualCycle = "Regular";
  gravida = "";
  para = "";
  allergies = "";
  risks = "";
  comments = "";

  constructor() {
    makeAutoObservable(this);
  }

  updateField(field: string, value: string) {
    (this as any)[field] = value;
  }

  reset() {
    Object.assign(this, new ProfileStore());
  }
}

export const profileStore = new ProfileStore();
