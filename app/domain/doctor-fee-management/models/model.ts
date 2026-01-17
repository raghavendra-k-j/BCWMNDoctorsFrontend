export enum ConsultationMode {
    Online = "Online",
    Offline = "Offline",
}

export enum DoctorFeeStatus {
    Active = "Active",
    Inactive = "Inactive",
}

export enum DoctorFeeType {
    FirstTime = "First-time",
    FollowUp = "Follow-up",
    ReportsReview = "Reports Review",
}

export interface DoctorFee {
    id: string;
    branchId: string;
    branchName: string;
    doctorId: string;
    doctorName: string;
    mode: ConsultationMode;
    type: DoctorFeeType | string;
    fees: number;
    status: DoctorFeeStatus;
}

export interface DoctorFeeListFilters {
    branchId?: string | null;
    doctorId?: string | null;
    mode?: ConsultationMode | null;
    type?: string | null;
    status?: DoctorFeeStatus | null;
    searchQuery?: string;
}
