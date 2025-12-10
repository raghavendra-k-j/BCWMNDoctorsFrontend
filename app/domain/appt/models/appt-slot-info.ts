import type { JsonObject } from "@/core/types/json";

export type ApptSlotInfoProps = {
    slotId: string;
    startsAt: Date;
    endsAt: Date;
};

export class ApptSlotInfo {
    public readonly slotId: string;
    public readonly startsAt: Date;
    public readonly endsAt: Date;

    constructor(props: ApptSlotInfoProps) {
        this.slotId = props.slotId;
        this.startsAt = props.startsAt;
        this.endsAt = props.endsAt;
    }

    static fromJson(json: JsonObject): ApptSlotInfo {
        return new ApptSlotInfo({
            slotId: json.slotId,
            startsAt: new Date(json.startsAt),
            endsAt: new Date(json.endsAt),
        });
    }

    toJson(): JsonObject {
        return {
            slotId: this.slotId,
            startsAt: this.startsAt.toISOString(),
            endsAt: this.endsAt.toISOString(),
        };
    }
}