import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";
import type { StaffId } from "@/domain/common/types/staff-id";

export type DoctorUnavailabilityNewProps = {
   
    userId: StaffId;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: TimeValue | null;
    endTime: TimeValue | null;
    description: string | null;

};

export class DoctorUnavailabilityNew {
    
    public readonly userId: StaffId;
    public readonly reason: string;
    public readonly startDate: Date;
    public readonly endDate: Date;
    public readonly isFullDate: boolean;
    public readonly startTime: TimeValue | null;
    public readonly endTime: TimeValue | null;
    public readonly description: string | null;
  

    constructor(props: DoctorUnavailabilityNewProps) {
     
        this.userId = props.userId;
        this.reason = props.reason;
        this.startDate = props.startDate;
        this.endDate = props.endDate;
        this.isFullDate = props.isFullDate;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.description = props.description;
    
    }

    static fromJson(json: JsonObject): DoctorUnavailabilityNew {
        return new DoctorUnavailabilityNew({
            // Map backend fields to frontend fields
      
            userId: json.doctorId,
            reason: json.reason || "",
            startDate: new Date(json.fromDate),
            endDate: new Date(json.toDate),
            isFullDate: json.fullDay !== null ? json.fullDay : true,
            startTime: json.fromTime ? TimeValue.from24Format(json.fromTime) : null,
            endTime: json.toTime ? TimeValue.from24Format(json.toTime) : null,
            description: json.description || null,

        });
    }
}