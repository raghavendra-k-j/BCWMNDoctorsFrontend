import type { TimeValue } from "@/domain/common/models/time-value";
import dayjs from "dayjs";

export type UpsertDoctorUnavailabilityNewReqProps = {
    id: number | null;
    doctorId: string;
    batchId: number | null;
    reason: string;
    leaveFromDate: Date;
    leaveToDate: Date;
    isFullDay: boolean;
    fromTime: TimeValue | null;
    toTime: TimeValue | null;
    description: string | null;
};

export class UpsertDoctorUnavailabilityNewReq {
    public readonly doctorNonworkingDaysId: number;
    public readonly doctorId: number;
    public readonly batchId: number;
    public readonly leaveFromDate: string;
    public readonly leaveToDate: string;
    public readonly leaveDate: string;
    public readonly fromTime: string | null;
    public readonly toTime: string | null;
    public readonly description: string | null;
    public readonly reason: string;

    constructor(props: UpsertDoctorUnavailabilityNewReqProps) {
        this.doctorNonworkingDaysId = props.id || 0;
        this.doctorId = Number(props.doctorId);
        this.batchId = props.batchId || 0;
        this.reason = props.reason;

        // Use dayjs to format dates as YYYY-MM-DD in local time
        this.leaveFromDate = dayjs(props.leaveFromDate).format('YYYY-MM-DD');
        this.leaveToDate = dayjs(props.leaveToDate).format('YYYY-MM-DD');
        this.leaveDate = this.leaveFromDate;

        // Convert TimeValue to string format "HH:mm" or "HH:mm:ss"
        // If full day, we might want to send null or default times. 
        // Based on common patterns, if it's not full day we send times.
        if (props.isFullDay) {
            this.fromTime = null;
            this.toTime = null;
        } else {
            this.fromTime = props.fromTime
                ? `${String(props.fromTime.hours).padStart(2, '0')}:${String(props.fromTime.minutes).padStart(2, '0')}:00`
                : null;
            this.toTime = props.toTime
                ? `${String(props.toTime.hours).padStart(2, '0')}:${String(props.toTime.minutes).padStart(2, '0')}:00`
                : null;
        }

        this.description = props.description;
    }
}
