import { action, makeObservable, observable } from "mobx";
import type { AdminNewAppointmentStore } from "../store";

export class PaymentStore {

    parentStore: AdminNewAppointmentStore;
    paymentMethod: string = ''; // Example payment method

    constructor({ parentStore }: { parentStore: AdminNewAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            paymentMethod: observable,
            setPaymentMethod: action,
        });
    }

    setPaymentMethod(paymentMethod: string) {
        this.paymentMethod = paymentMethod;
    }

}