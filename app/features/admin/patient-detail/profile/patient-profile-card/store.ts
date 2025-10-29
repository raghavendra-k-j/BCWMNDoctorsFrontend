import { makeAutoObservable } from "mobx";

export class OverviewPatientDetailsStore {
  name = "Bhagyalakshmi";
  age = 34;
  mobile = "8888888888";
  scanEDD = "Jul 20, 2025";
  gestAge = "39w 6d";

  constructor() {
    makeAutoObservable(this);
  }

  setPatientDetails(details: {
    name : string | undefined;
    age : number | undefined;
    mobile : string | undefined;
    scanEDD : string | undefined;
    gestAge : string | undefined;
  }) {
    if (details.name) this.name = details.name;
    if (details.age) this.age = details.age;
    if (details.mobile) this.mobile = details.mobile;
    if (details.scanEDD) this.scanEDD = details.scanEDD;
    if (details.gestAge) this.gestAge = details.gestAge;
  }
}

export const overviewPatientDetailsStore = new OverviewPatientDetailsStore();
