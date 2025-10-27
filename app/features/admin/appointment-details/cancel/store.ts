import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable } from "mobx";

export class CancelAppointmentStore {
   
    reason: InputValue<string> = new InputValue("");
    refundAmount: InputValue<number> = new InputValue(0);


    constructor() {
        makeObservable(this);
    }

    cancelAppointment() {
        console.log("Canceling appointment with reason:", this.reason, "refund:", this.refundAmount);
    }
}