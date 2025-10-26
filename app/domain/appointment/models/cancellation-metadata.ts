import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";

export type CancellationMetadataProps = {
    maxRefundAmount: Amount;
    defaultRefundAmount: Amount;
    minRefundAmount: Amount;
    canEditRefundAmount: boolean;
};

export class CancellationMetadata {
    public readonly maxRefundAmount: Amount;
    public readonly defaultRefundAmount: Amount;
    public readonly minRefundAmount: Amount;
    public readonly canEditRefundAmount: boolean;

    constructor(props: CancellationMetadataProps) {
        this.maxRefundAmount = props.maxRefundAmount;
        this.defaultRefundAmount = props.defaultRefundAmount;
        this.minRefundAmount = props.minRefundAmount;
        this.canEditRefundAmount = props.canEditRefundAmount;
    }

    static fromJson(json: JsonObject): CancellationMetadata {
        return new CancellationMetadata({
            maxRefundAmount: Amount.fromValue(json.maximumRefundableAmount),
            defaultRefundAmount: Amount.fromValue(json.defaultRefundableAmount),
            minRefundAmount: Amount.fromValue(json.minimumRefundableAmount),
            canEditRefundAmount: json.allowEditingRefundableAmount,
        });
    }
}