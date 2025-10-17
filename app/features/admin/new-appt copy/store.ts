import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";

export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    avatarId: string;
    availableSlots: TimeSlot[];
}

export interface TimeSlot {
    id: string;
    time: string;
    available: boolean;
}

export class NewAppointmentStore {

    navigate: NavigateFunction;
    
    doctors: Doctor[] = [
        {
            id: "1",
            name: "Dr. Sarah Johnson",
            specialty: "Cardiologist",
            avatarId: "sarah-johnson",
            availableSlots: [
                { id: "1-1", time: "09:00 AM", available: true },
                { id: "1-2", time: "09:30 AM", available: true },
                { id: "1-3", time: "10:00 AM", available: false },
                { id: "1-4", time: "10:30 AM", available: true },
                { id: "1-5", time: "11:00 AM", available: true },
                { id: "1-6", time: "02:00 PM", available: true },
                { id: "1-7", time: "02:30 PM", available: false },
                { id: "1-8", time: "03:00 PM", available: true },
            ]
        },
        {
            id: "2",
            name: "Dr. Michael Chen",
            specialty: "Dermatologist",
            avatarId: "michael-chen",
            availableSlots: [
                { id: "2-1", time: "08:30 AM", available: true },
                { id: "2-2", time: "09:00 AM", available: true },
                { id: "2-3", time: "09:30 AM", available: true },
                { id: "2-4", time: "10:00 AM", available: false },
                { id: "2-5", time: "10:30 AM", available: true },
                { id: "2-6", time: "01:30 PM", available: true },
                { id: "2-7", time: "02:00 PM", available: true },
                { id: "2-8", time: "02:30 PM", available: true },
            ]
        },
        {
            id: "3",
            name: "Dr. Emily Rodriguez",
            specialty: "Pediatrician",
            avatarId: "emily-rodriguez",
            availableSlots: [
                { id: "3-1", time: "09:00 AM", available: true },
                { id: "3-2", time: "09:30 AM", available: false },
                { id: "3-3", time: "10:00 AM", available: true },
                { id: "3-4", time: "10:30 AM", available: true },
                { id: "3-5", time: "11:00 AM", available: true },
                { id: "3-6", time: "03:00 PM", available: true },
                { id: "3-7", time: "03:30 PM", available: true },
                { id: "3-8", time: "04:00 PM", available: false },
            ]
        },
        {
            id: "4",
            name: "Dr. David Kim",
            specialty: "Orthopedic Surgeon",
            avatarId: "david-kim",
            availableSlots: [
                { id: "4-1", time: "08:00 AM", available: true },
                { id: "4-2", time: "08:30 AM", available: true },
                { id: "4-3", time: "09:00 AM", available: true },
                { id: "4-4", time: "09:30 AM", available: false },
                { id: "4-5", time: "02:00 PM", available: true },
                { id: "4-6", time: "02:30 PM", available: true },
                { id: "4-7", time: "03:00 PM", available: true },
                { id: "4-8", time: "03:30 PM", available: true },
            ]
        },
        {
            id: "5",
            name: "Dr. Lisa Thompson",
            specialty: "Gynecologist",
            avatarId: "lisa-thompson",
            availableSlots: [
                { id: "5-1", time: "10:00 AM", available: true },
                { id: "5-2", time: "10:30 AM", available: true },
                { id: "5-3", time: "11:00 AM", available: false },
                { id: "5-4", time: "11:30 AM", available: true },
                { id: "5-5", time: "01:00 PM", available: true },
                { id: "5-6", time: "01:30 PM", available: true },
                { id: "5-7", time: "02:00 PM", available: true },
                { id: "5-8", time: "02:30 PM", available: true },
            ]
        }
    ];

    selectedDoctor: Doctor | null = null;
    selectedSlot: TimeSlot | null = null;
    consultationType: string = "";
    symptoms: string[] = [];
    notifications: {
        email: boolean;
        sms: boolean;
    } = {
        email: false,
        sms: false
    };
    currentStep: number = 1; // 1 = Basic info (date, patient, doctor), 2 = Details, 3 = Payment/Confirmation

    // Payment and draft appointment data
    draftAppointmentId: string | null = null;
    paymentAmount: number = 0;
    paymentMethod: string = "";
    appointmentLink: string | null = null;

    constructor({ navigate }: { navigate: NavigateFunction }) {
        this.navigate = navigate;
        makeObservable(this, {
            doctors: observable,
            selectedDoctor: observable,
            selectedSlot: observable,
            consultationType: observable,
            symptoms: observable,
            notifications: observable,
            currentStep: observable,
            draftAppointmentId: observable,
            paymentAmount: observable,
            paymentMethod: observable,
            appointmentLink: observable
        });
    }

    selectDoctor(doctor: Doctor) {
        this.selectedDoctor = doctor;
        this.selectedSlot = null; // Reset slot selection when doctor changes
    }

    selectSlot(slot: TimeSlot) {
        this.selectedSlot = slot;
    }

    setConsultationType(type: string) {
        this.consultationType = type;
    }

    setSymptoms(symptoms: string[]) {
        this.symptoms = symptoms;
    }

    setNotification(type: 'email' | 'sms', enabled: boolean) {
        this.notifications[type] = enabled;
    }

    // Validation: at least one notification method should be selected if contact details are valid
    get hasValidNotifications(): boolean {
        // For now, notifications are optional, but this can be enhanced when patient contact details are available
        return this.notifications.email || this.notifications.sms;
    }

    // Step navigation
    nextStep() {
        if (this.currentStep === 1 && this.canProceedToDetails()) {
            this.currentStep = 2;
        } else if (this.currentStep === 2 && this.canProceedToPayment()) {
            this.currentStep = 3;
            this.createDraftAppointment();
        }
    }

    previousStep() {
        if (this.currentStep === 2) {
            this.currentStep = 1;
        } else if (this.currentStep === 3) {
            this.currentStep = 2;
        }
    }

    canProceedToDetails(): boolean {
        return !!(this.selectedDoctor && this.selectedSlot);
    }

    canProceedToPayment(): boolean {
        return !!this.consultationType;
    }

    createDraftAppointment() {
        // Simulate creating a draft appointment
        this.draftAppointmentId = `draft-${Date.now()}`;
        this.paymentAmount = this.consultationType === 'gynae' ? 150 : 200; // Different rates for different consultation types
        this.appointmentLink = `https://clinic.example.com/appointments/${this.draftAppointmentId}`;
    }

    setPaymentMethod(method: string) {
        this.paymentMethod = method;
    }

    confirmAppointment() {
        // Here you would typically make an API call to confirm the appointment
        console.log('Appointment confirmed:', {
            doctor: this.selectedDoctor?.name,
            slot: this.selectedSlot?.time,
            consultationType: this.consultationType,
            symptoms: this.symptoms,
            notifications: this.notifications,
            paymentMethod: this.paymentMethod
        });
        // Reset the form or navigate to success page
    }

    navigateToNewPatient() {
        this.navigate(adminNewPatientRoute);
    }

}