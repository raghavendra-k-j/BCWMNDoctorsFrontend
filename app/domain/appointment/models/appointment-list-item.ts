import { AppointmentSlot } from "./appointment-slot";
import { AppointmentPaymentStatus } from "./appointment-payment-status";
import { AppointmentStatus } from "./appointment-status";
import { PatientBase } from "@/domain/common/models/patient-base";
import { DoctorBase } from "@/domain/common/models/doctor-base";
import type { JsonObject } from "@/core/types/json";

export class AppointmentListItem {
    id: number;
    patient: PatientBase;
    doctor: DoctorBase;
    appointmentSlot: AppointmentSlot;
    paymentStatus: AppointmentPaymentStatus;
    status: AppointmentStatus;
    createdAt: Date;

    constructor(
        id: number,
        patient: PatientBase,
        doctor: DoctorBase,
        appointmentSlot: AppointmentSlot,
        paymentStatus: AppointmentPaymentStatus,
        status: AppointmentStatus,
        createdAt: Date
    ) {
        this.id = id;
        this.patient = patient;
        this.doctor = doctor;
        this.appointmentSlot = appointmentSlot;
        this.paymentStatus = paymentStatus;
        this.status = status;
        this.createdAt = createdAt;
    }

    static fromJson(json: JsonObject): AppointmentListItem {
        return new AppointmentListItem(
            json.id,
            PatientBase.fromJson(json.patient),
            DoctorBase.fromJson(json.doctor),
            AppointmentSlot.fromJson(json.appointmentSlot),
            AppointmentPaymentStatus.fromValue(json.paymentStatus),
            AppointmentStatus.fromValue(json.status),
            new Date(json.createdAt)
        );
    }
}