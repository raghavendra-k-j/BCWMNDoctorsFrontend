import type { StaffId } from "@/domain/common/types/staff-id";
import type { TimeValue } from "@/domain/common/models/time-value";

export type UpsertDoctorUnavailabilityNewReqProps = {
    id: number | null;
    doctorId: string;
    reason: string;
    leaveFromDate: Date;
    leaveToDate: Date;
    isFullDay: boolean;
    fromTime: TimeValue | null;
    toTime: TimeValue | null;
    description: string | null;
};

export class UpsertDoctorUnavailabilityNewReq {
    public readonly id: number | null;
    public readonly doctorId: string;
    public readonly reason: string;
    public readonly leaveFromDate: Date;
    public readonly leaveToDate: Date;
    public readonly isFullDay: boolean;
    public readonly fromTime: string | null;  // Changed to string
    public readonly toTime: string | null;    // Changed to string
    public readonly description: string | null;

    constructor(props: UpsertDoctorUnavailabilityNewReqProps) {
        this.id = props.id;
        this.doctorId = props.doctorId;
        this.reason = props.reason;
        this.leaveFromDate = props.leaveFromDate;
        this.leaveToDate = props.leaveToDate;
        this.isFullDay = props.isFullDay;
        // Convert TimeValue to string format "HH:mm"
        this.fromTime = props.fromTime 
            ? `${String(props.fromTime.hours).padStart(2, '0')}:${String(props.fromTime.minutes).padStart(2, '0')}` 
            : null;
        this.toTime = props.toTime 
            ? `${String(props.toTime.hours).padStart(2, '0')}:${String(props.toTime.minutes).padStart(2, '0')}` 
            : null;
        this.description = props.description;
    }
}