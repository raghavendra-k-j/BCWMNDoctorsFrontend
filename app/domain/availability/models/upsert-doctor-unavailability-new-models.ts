import { formatLocalDateIso, formatTimeIso } from "@/core/utils/date-fmt";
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
        this.fromTime = props.isFullDay ? null : formatTimeIso(props.fromTime);
        this.toTime = props.isFullDay ? null : formatTimeIso(props.toTime);
        // Use dayjs to format dates as YYYY-MM-DD in local time
        this.leaveFromDate = formatLocalDateIso(props.leaveFromDate);
        this.leaveToDate = formatLocalDateIso(props.leaveToDate);
        this.leaveDate = this.leaveFromDate;

        this.description = props.description;
    }
}
