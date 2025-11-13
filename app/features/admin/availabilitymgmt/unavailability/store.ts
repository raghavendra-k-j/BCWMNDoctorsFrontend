import { makeAutoObservable } from "mobx";

export class DoctorUnavailabilityStore {
  constructor() {
    makeAutoObservable(this);
  }
}