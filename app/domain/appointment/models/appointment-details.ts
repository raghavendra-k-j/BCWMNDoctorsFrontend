import { AppointmentSlot } from "./appointment-slot";
import { AppointmentPaymentStatus } from "./appointment-payment-status";
import { AppointmentStatus } from "./appointment-status";
import { PatientBase } from "@/domain/common/models/patient-base";
import { DoctorBase } from "@/domain/common/models/doctor-base";
import { ConsultationType } from "./consultation-type";
import { AdminActor } from "@/domain/common/models/actor";
import type { JsonObject } from "@/core/types/json";

export type AppointmentDetailsProps = {
    id: number;
    patient: PatientBase;
    doctor: DoctorBase;
    appointmentSlot: AppointmentSlot;
    paymentStatus: AppointmentPaymentStatus;
    status: AppointmentStatus;
    consultationType: ConsultationType;
    reason: string;
    symptoms: string | null;
    creator: AdminActor;
    createdAt: Date;
    updater: AdminActor;
    updatedAt: Date;
}

export class AppointmentDetails {
    public readonly id: number;
    public readonly patient: PatientBase;
    public readonly doctor: DoctorBase;
    public readonly appointmentSlot: AppointmentSlot;
    public readonly paymentStatus: AppointmentPaymentStatus;
    public readonly status: AppointmentStatus;
    public readonly consultationType: ConsultationType;
    public readonly reason: string;
    public readonly symptoms: string | null;
    public readonly creator: AdminActor;
    public readonly createdAt: Date;
    public readonly updater: AdminActor;
    public readonly updatedAt: Date;

    constructor(props: AppointmentDetailsProps) {
        this.id = props.id;
        this.patient = props.patient;
        this.doctor = props.doctor;
        this.appointmentSlot = props.appointmentSlot;
        this.paymentStatus = props.paymentStatus;
        this.status = props.status;
        this.consultationType = props.consultationType;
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
            patient: PatientBase.fromJson(json.patient),
            doctor: DoctorBase.fromJson(json.doctor),
            appointmentSlot: AppointmentSlot.fromJson(json.appointmentSlot),
            paymentStatus: AppointmentPaymentStatus.fromValue(json.paymentStatus),
            status: AppointmentStatus.fromValue(json.status),
            consultationType: ConsultationType.fromJSON(json.consultationType),
            reason: json.reason,
            symptoms: json.symptoms,
            creator: AdminActor.fromJson(json.creator as JsonObject),
            createdAt: new Date(json.createdAt),
            updater: AdminActor.fromJson(json.updater as JsonObject),
            updatedAt: new Date(json.updatedAt),
        });
    }
}