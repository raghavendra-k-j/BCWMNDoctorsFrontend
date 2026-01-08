import type { JsonObject } from "@/core/types/json";

export type ApptCancellationInfoProps = {
    cancellationReason: string;
    canceledAt: Date;
};

export class ApptCancellationInfo {
    public readonly cancellationReason: string;
    public readonly canceledAt: Date;

    constructor(props: ApptCancellationInfoProps) {
        this.cancellationReason = props.cancellationReason;
        this.canceledAt = props.canceledAt;
    }

    static fromJson(json: JsonObject): ApptCancellationInfo {
        return new ApptCancellationInfo({
            cancellationReason: json.cancellationReason,
            canceledAt: new Date(json.canceledAt),
        });
    }
}
