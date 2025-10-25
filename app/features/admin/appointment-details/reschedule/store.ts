import { makeObservable, observable, action } from "mobx";

export class RescheduleAppointmentStore {
    selectedDoctor: any = null;
    doctors: any[] = []; // Placeholder for doctors list
    newDate: Date | null = null;

    constructor() {
        makeObservable(this, {
            selectedDoctor: observable,
            doctors: observable,
            newDate: observable,
            setNewDate: action,
            rescheduleAppointment: action,
        });
    }

    setNewDate(date: Date | null) {
        this.newDate = date;
    }

    rescheduleAppointment() {
        // TODO: Implement reschedule logic
        console.log("Rescheduling to doctor:", this.selectedDoctor, "date:", this.newDate);
    }
}