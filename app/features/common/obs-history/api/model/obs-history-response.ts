import type { JsonObject } from "@/core/types/json";

// Obstetric History Item Response Model
export type ObstetricHistoryItemProps = {
    obstetricHistoryId?: number;
    branchId?: number;
    patientId: string;
    pregnancyNo?: number;
    pregnancyYear?: string;
    pregnancyOutcome?: string;
    gestationalAge?: string;
    modeOfDelivery?: string;
    babyGender?: string;
    babyWeight?: string;
    risks?: any; // Can be string (old) or array (new)
    remarks?: string;
    conceptionMethod?: string;
    conceptionMode?: string;
    fetusCount?: number;
    fetusDetails?: any[];
    createdAt?: Date;
    creator?: any;
    updatedAt?: Date;
    updater?: any;
    tearDetails?: string;
};

export class ObstetricHistoryItem {
    public readonly obstetricHistoryId?: number;
    public readonly branchId?: number;
    public readonly patientId: string;
    public readonly pregnancyNo?: number;
    public readonly pregnancyYear?: string;
    public readonly pregnancyOutcome?: string;
    public readonly gestationalAge?: string;
    public readonly modeOfDelivery?: string;
    public readonly babyGender?: string;
    public readonly babyWeight?: string;
    public readonly risks?: any;
    public readonly remarks?: string;
    public readonly conceptionMethod?: string;
    public readonly fetusCount?: number;
    public readonly fetusDetails?: any[];
    public readonly createdAt?: Date;
    public readonly creator?: any;
    public readonly updatedAt?: Date;
    public readonly updater?: any;
    public readonly tearDetails?: string;

    constructor(props: ObstetricHistoryItemProps) {
        this.obstetricHistoryId = props.obstetricHistoryId;
        this.branchId = props.branchId;
        this.patientId = props.patientId;
        this.pregnancyNo = props.pregnancyNo;
        this.pregnancyYear = props.pregnancyYear;
        this.pregnancyOutcome = props.pregnancyOutcome;
        this.gestationalAge = props.gestationalAge;
        this.modeOfDelivery = props.modeOfDelivery;
        this.babyGender = props.babyGender;
        this.babyWeight = props.babyWeight;
        this.risks = props.risks;
        this.remarks = props.remarks;
        this.conceptionMethod = props.conceptionMethod || props.conceptionMode;
        this.fetusCount = props.fetusCount;
        this.fetusDetails = props.fetusDetails;
        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
        this.tearDetails = props.tearDetails;
    }

    static fromJson(json: JsonObject): ObstetricHistoryItem {
        return new ObstetricHistoryItem({
            obstetricHistoryId: json.obstetricHistoryId as number,
            branchId: json.branchId as number,
            patientId: json.patientId as string,
            pregnancyNo: json.pregnancyNo as number,
            pregnancyYear: json.pregnancyYear as string,
            pregnancyOutcome: json.pregnancyOutcome as string,
            gestationalAge: json.gestationalAge as string,
            modeOfDelivery: json.modeOfDelivery as string,
            babyGender: json.babyGender as string,
            babyWeight: json.babyWeight as string,
            risks: json.risks,
            remarks: json.remarks as string,
            conceptionMethod: json.conceptionMethod as string,
            conceptionMode: json.conceptionMode as string,
            fetusCount: json.fetusCount as number,
            fetusDetails: json.fetusDetails as any[],
            tearDetails: json.tearDetails as string
        });
    }
}
