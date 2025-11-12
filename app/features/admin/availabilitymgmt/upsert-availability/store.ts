import { makeAutoObservable } from "mobx";

export class DoctorUpsertAvailabilityStore {
  constructor() {
    makeAutoObservable(this);
  }
}