import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { DoctorBase } from "@/domain/common/models/doctor-base";
import { PatientBase } from "@/domain/common/models/patient-base";
import { PaymentStatus } from "@/domain/payments/models/payment-status";
import { AppointmentSlot } from "./appointment-slot";
import { AppointmentStatus } from "./appointment-status";
import { ConsultationSpecialty } from "./consultation-specialty";

export type AppointmentDetailsProps = {
    id: number;
    code: string;
    patient: PatientBase;
    doctor: DoctorBase;
    appointmentSlot: AppointmentSlot;
    paymentStatus: PaymentStatus;
    status: AppointmentStatus;
    consultationSpecialty: ConsultationSpecialty;
    reason: string;
    symptoms: string | null;
    creator: StaffActor;
    createdAt: Date;
    updater: StaffActor;
    updatedAt: Date;
}

export class AppointmentDetails {
    public readonly id: number;
    public readonly code: string;
    public readonly patient: PatientBase;
    public readonly doctor: DoctorBase;
    public readonly appointmentSlot: AppointmentSlot;
    public readonly paymentStatus: PaymentStatus;
    public readonly status: AppointmentStatus;
    public readonly consultationSpecialty: ConsultationSpecialty;
    public readonly reason: string;
    public readonly symptoms: string | null;
    public readonly creator: StaffActor;
    public readonly createdAt: Date;
    public readonly updater: StaffActor;
    public readonly updatedAt: Date;

    constructor(props: AppointmentDetailsProps) {
        this.id = props.id;
        this.code = props.code;
        this.patient = props.patient;
        this.doctor = props.doctor;
        this.appointmentSlot = props.appointmentSlot;
        this.paymentStatus = props.paymentStatus;
        this.status = props.status;
        this.consultationSpecialty = props.consultationSpecialty;
        this.reason = props.reason;
        this.symptoms = props.symptoms;
        this.creator = props.creator;
        this.createdAt = props.createdAt;
        this.updater = props.updater;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): AppointmentDetails {
        return new AppointmentDetails({
            id: json.id,
            code: json.code,
            patient: PatientBase.fromJson(json.patient),
            doctor: DoctorBase.fromJson(json.doctor),
            appointmentSlot: AppointmentSlot.fromJson(json.appointmentSlot),
            paymentStatus: PaymentStatus.fromValue(json.paymentStatus),
            status: AppointmentStatus.fromValue(json.status),
            consultationSpecialty: ConsultationSpecialty.fromJson(json.consultationSpecialty),
            reason: json.reason,
            symptoms: json.symptoms,
            creator: StaffActor.fromJson(json.creator as JsonObject),
            createdAt: new Date(json.createdAt),
            updater: StaffActor.fromJson(json.updater as JsonObject),
            updatedAt: new Date(json.updatedAt),
        });
    }
}