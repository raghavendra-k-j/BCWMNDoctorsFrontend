import type { JsonObject } from "@/core/types/json";

// Obstetric Summary Response Model
export type ObstetricSummaryResponseProps = {
    obsSummaryId?: number;
    branchId?: number;
    patientId: string;
    gravida: number | null;
    para: number | null;
    totalTermBirths: number | null;
    totalPretermBirths: number | null;
    totalAbortions: number | null;
    totalLivingChildren: number | null;
    totalMiscarriages: number | null;
    ectopic: number | null;
};

export class ObstetricSummaryResponse {
    public readonly obsSummaryId?: number;
    public readonly branchId?: number;
    public readonly patientId: string;
    public readonly gravida: number | null;
    public readonly para: number | null;
    public readonly totalTermBirths: number | null;
    public readonly totalPretermBirths: number | null;
    public readonly totalAbortions: number | null;
    public readonly totalLivingChildren: number | null;
    public readonly totalMiscarriages: number | null;
    public readonly ectopic: number | null;

    constructor(props: ObstetricSummaryResponseProps) {
        this.obsSummaryId = props.obsSummaryId;
        this.branchId = props.branchId;
        this.patientId = props.patientId;
        this.gravida = props.gravida;
        this.para = props.para;
        this.totalTermBirths = props.totalTermBirths;
        this.totalPretermBirths = props.totalPretermBirths;
        this.totalAbortions = props.totalAbortions;
        this.totalLivingChildren = props.totalLivingChildren;
        this.totalMiscarriages = props.totalMiscarriages;
        this.ectopic = props.ectopic;
    }

    static fromJson(json: JsonObject): ObstetricSummaryResponse {
        return new ObstetricSummaryResponse({
            obsSummaryId: (json.obsSummaryId as number | null) ?? undefined,
            branchId: (json.branchId as number | null) ?? undefined,
            patientId: json.patientId as string,
            gravida: json.gravida as number | null,
            para: json.para as number | null,
            totalTermBirths: json.totalTermBirths as number | null,
            totalPretermBirths: json.totalPretermBirths as number | null,
            totalAbortions: json.totalAbortions as number | null,
            totalLivingChildren: json.totalLivingChildren as number | null,
            totalMiscarriages: json.totalMiscarriages as number | null,
            ectopic: json.ectopic as number | null
        });
    }
}
