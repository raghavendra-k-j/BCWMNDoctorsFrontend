import { makeAutoObservable } from "mobx";

export class DoctorAvailabilityStore {
  constructor() {
    makeAutoObservable(this);
  }
}