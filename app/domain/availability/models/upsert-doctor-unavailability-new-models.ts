import type { StaffId } from "@/domain/common/types/staff-id";
import type { TimeValue } from "@/domain/common/models/time-value";

export type UpsertDoctorUnavailabilityNewReqProps = {
    id: number | null;
    doctorId: string;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: TimeValue | null;
    endTime: TimeValue | null;
    notes: string | null;
};

export class UpsertDoctorUnavailabilityNewReq {
    public readonly id: number | null;
    public readonly doctorId: string;
    public readonly reason: string;
    public readonly startDate: Date;
    public readonly endDate: Date;
    public readonly isFullDate: boolean;
    public readonly startTime: TimeValue | null;
    public readonly endTime: TimeValue | null;
    public readonly notes: string | null;

    constructor(props: UpsertDoctorUnavailabilityNewReqProps) {
        this.id = props.id;
        this.doctorId = props.doctorId;
        this.reason = props.reason;
        this.startDate = props.startDate;
        this.endDate = props.endDate;
        this.isFullDate = props.isFullDate;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.notes = props.notes;
    }
}
