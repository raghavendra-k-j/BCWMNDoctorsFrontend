import type { JsonObject } from "@/core/types/json";
import { ApptStatus } from "./appt-status";
import { ApptPatientInfo } from "./appt-patient-info";
import { ApptDoctorInfo } from "./appt-doctor-info";
import { ApptSlotInfo } from "./appt-slot-info";
import { ApptPaymentInfo } from "./appt-payment-info";
import { ApptMeetingDetails } from "./appt-meeting-details";

export type ApptDetailsProps = {
    apptId: string;
    apptCode: string;
    apptUid: string;
    status: ApptStatus;
    patientInfo: ApptPatientInfo;
    doctorInfo: ApptDoctorInfo;
    slotInfo: ApptSlotInfo;
    paymentInfo: ApptPaymentInfo;
    meetingDetails: ApptMeetingDetails | null;
    consultationType: string;
    reason: string;
    symptoms: string | null;
};

export class ApptDetails {
    public readonly apptId: string;
    public readonly apptCode: string;
    public readonly apptUid: string;
    public readonly status: ApptStatus;
    public readonly patientInfo: ApptPatientInfo;
    public readonly doctorInfo: ApptDoctorInfo;
    public readonly slotInfo: ApptSlotInfo;
    public readonly paymentInfo: ApptPaymentInfo;
    public readonly meetingDetails: ApptMeetingDetails | null;
    public readonly consultationType: string;
    public readonly reason: string;
    public readonly symptoms: string | null;

    constructor(props: ApptDetailsProps) {
        this.apptId = props.apptId;
        this.apptCode = props.apptCode;
        this.apptUid = props.apptUid;
        this.status = props.status;
        this.patientInfo = props.patientInfo;
        this.doctorInfo = props.doctorInfo;
        this.slotInfo = props.slotInfo;
        this.paymentInfo = props.paymentInfo;
        this.meetingDetails = props.meetingDetails;
        this.consultationType = props.consultationType;
        this.reason = props.reason;
        this.symptoms = props.symptoms;
    }

    static fromJson(json: JsonObject): ApptDetails {
        return new ApptDetails({
            apptId: json.apptId.toString(),
            apptCode: json.apptCode,
            apptUid: json.apptUid,
            status: ApptStatus.requireFromValue(json.status),
            patientInfo: ApptPatientInfo.fromJson(json.patientInfo),
            doctorInfo: ApptDoctorInfo.fromJson(json.doctorInfo),
            slotInfo: ApptSlotInfo.fromJson(json.slotInfo),
            paymentInfo: ApptPaymentInfo.fromJson(json.paymentInfo),
            meetingDetails: json.meetingDetails ? ApptMeetingDetails.fromJson(json.meetingDetails) : null,
            consultationType: json.consultationType,
            reason: json.reason,
            symptoms: json.symptoms,
        });
    }

    toJson(): JsonObject {
        return {
            apptId: this.apptId,
            apptCode: this.apptCode,
            apptUid: this.apptUid,
            status: this.status.toJson(),
            patientInfo: this.patientInfo.toJson(),
            doctorInfo: this.doctorInfo.toJson(),
            slotInfo: this.slotInfo.toJson(),
            paymentInfo: this.paymentInfo.toJson(),
            meetingDetails: this.meetingDetails?.toJson() ?? null,
            consultationType: this.consultationType,
            reason: this.reason,
            symptoms: this.symptoms,
        };
    }
}
