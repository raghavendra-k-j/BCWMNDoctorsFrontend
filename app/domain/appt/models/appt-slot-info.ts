import type { JsonObject } from "@/core/types/json";

export type ApptSlotInfoProps = {
    slotId: string;
    startsAt: Date;
    endsAt: Date;
    holdExpiresAt: Date | null;
    isHoldExpired: boolean | null;
};

export class ApptSlotInfo {
    public readonly slotId: string;
    public readonly startsAt: Date;
    public readonly endsAt: Date;
    public readonly holdExpiresAt: Date | null;
    public readonly isHoldExpired: boolean | null;

    constructor(props: ApptSlotInfoProps) {
        this.slotId = props.slotId;
        this.startsAt = props.startsAt;
        this.endsAt = props.endsAt;
        this.holdExpiresAt = props.holdExpiresAt;
        this.isHoldExpired = props.isHoldExpired;
    }

    static fromJson(json: JsonObject): ApptSlotInfo {
        return new ApptSlotInfo({
            slotId: json.slotId,
            startsAt: new Date(json.startsAt),
            endsAt: new Date(json.endsAt),
            holdExpiresAt: json.holdExpiresAt ? new Date(json.holdExpiresAt as string) : null,
            isHoldExpired: json.isHoldExpired,
        });
    }
}