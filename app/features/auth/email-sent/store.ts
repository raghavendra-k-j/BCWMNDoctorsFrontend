// store.ts
import { makeObservable, observable, action } from "mobx";

export class EmailSentStore {
  email = "";

  constructor() {
    makeObservable(this, {
      email: observable,
      setEmail: action,
    });
  }

  setEmail(email: string) {
    this.email = email;
  }
}
