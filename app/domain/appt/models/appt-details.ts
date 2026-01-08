import type { JsonObject } from "@/core/types/json";
import { parseApptType, type ApptType } from "@/domain/common/models/appt-type";
import { parseClinicalCategory, type ClinicalCategory } from "@/domain/common/models/clinical-category";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { ApptCancellationInfo } from "./appt-cancellation-info";
import { ApptDoctorInfo } from "./appt-doctor-info";
import { ApptMeetingDetails } from "./appt-meeting-details";
import { ApptPatientInfo } from "./appt-patient-info";
import { ApptPaymentInfo } from "./appt-payment-info";
import { ApptSlotInfo } from "./appt-slot-info";
import { ApptStatus } from "./appt-status";
import { parseLastRescheduleInfo, type LastRescheduleInfo } from "./last-reschedule-info";

export type ApptDetailsProps = {
    apptId: string;
    apptCode: string;
    apptUid: string;
    status: ApptStatus;
    patientInfo: ApptPatientInfo;
    doctorInfo: ApptDoctorInfo;
    slotInfo: ApptSlotInfo;
    paymentInfo: ApptPaymentInfo | null;
    isFreeAppointment: boolean;
    meetingDetails: ApptMeetingDetails | null;
    lastRescheduleInfo: LastRescheduleInfo | null;
    cancellationInfo: ApptCancellationInfo | null;
    consultationMode: ConsultationMode;
    clinicalCategory: ClinicalCategory;
    apptType: ApptType;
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
    public readonly paymentInfo: ApptPaymentInfo | null;
    public readonly isFreeAppointment: boolean;
    public readonly meetingDetails: ApptMeetingDetails | null;
    public readonly lastRescheduleInfo: LastRescheduleInfo | null;
    public readonly cancellationInfo: ApptCancellationInfo | null;
    public readonly consultationMode: ConsultationMode;
    public readonly clinicalCategory: ClinicalCategory;
    public readonly apptType: ApptType;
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
        this.isFreeAppointment = props.isFreeAppointment;
        this.meetingDetails = props.meetingDetails;
        this.lastRescheduleInfo = props.lastRescheduleInfo;
        this.cancellationInfo = props.cancellationInfo;
        this.consultationMode = props.consultationMode;
        this.clinicalCategory = props.clinicalCategory;
        this.apptType = props.apptType;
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
            paymentInfo: json.paymentInfo ? ApptPaymentInfo.fromJson(json.paymentInfo) : null,
            isFreeAppointment: json.isFreeAppointment === true,
            meetingDetails: json.meetingDetails ? ApptMeetingDetails.fromJson(json.meetingDetails) : null,
            lastRescheduleInfo: json.lastRescheduleInfo ? parseLastRescheduleInfo(json.lastRescheduleInfo) : null,
            cancellationInfo: json.cancellationInfo ? ApptCancellationInfo.fromJson(json.cancellationInfo) : null,
            consultationMode: ConsultationMode.requireFromValue(json.consultationMode),
            clinicalCategory: parseClinicalCategory(json.clinicalCategory),
            apptType: parseApptType(json.apptType),
            reason: json.reason,
            symptoms: json.symptoms,
        });
    }
}
