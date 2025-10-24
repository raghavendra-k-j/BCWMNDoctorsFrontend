import type { JsonObject } from "@/core/types/json";
import { DoctorBase } from "@/domain/common/models/doctor-base";
import { PatientBase } from "@/domain/common/models/patient-base";
import { PaymentStatus } from "@/domain/payments/models/payment-status";
import { AppointmentSlot } from "./appointment-slot";
import { AppointmentStatus } from "./appointment-status";

export type AppointmentListItemProps = {
    id: number;
    code: string;
    patient: PatientBase;
    doctor: DoctorBase;
    appointmentSlot: AppointmentSlot;
    paymentStatus: PaymentStatus;
    status: AppointmentStatus;
    createdAt: Date;
}

export class AppointmentListItem {
    public readonly id: number;
    public readonly code: string;
    public readonly patient: PatientBase;
    public readonly doctor: DoctorBase;
    public readonly appointmentSlot: AppointmentSlot;
    public readonly paymentStatus: PaymentStatus;
    public readonly status: AppointmentStatus;
    public readonly createdAt: Date;

    constructor(props: AppointmentListItemProps) {
        this.id = props.id;
        this.code = props.code;
        this.patient = props.patient;
        this.doctor = props.doctor;
        this.appointmentSlot = props.appointmentSlot;
        this.paymentStatus = props.paymentStatus;
        this.status = props.status;
        this.createdAt = props.createdAt;
    }

    static fromJson(json: JsonObject): AppointmentListItem {
        return new AppointmentListItem({
            id: json.id,
            code: json.code,
            patient: PatientBase.fromJson(json.patient),
            doctor: DoctorBase.fromJson(json.doctor),
            appointmentSlot: AppointmentSlot.fromJson(json.appointmentSlot),
            paymentStatus: PaymentStatus.fromValue(json.paymentStatus),
            status: AppointmentStatus.fromValue(json.status),
            createdAt: new Date(json.createdAt),
        });
    }
}