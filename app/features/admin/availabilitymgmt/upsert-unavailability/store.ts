import { makeAutoObservable } from "mobx";

export class DoctorUpsertUnavailabilityStore {
  constructor() {
    makeAutoObservable(this);
  }
}