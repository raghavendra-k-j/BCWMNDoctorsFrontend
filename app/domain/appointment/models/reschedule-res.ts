import type { JsonObject } from "@/core/types/json";

export type RescheduleResProps = {
    success: boolean;
};

export class RescheduleRes {
    public readonly success: boolean;

    constructor(props: RescheduleResProps) {
        this.success = props.success;
    }

    static fromJson(json: JsonObject): RescheduleRes {
        return new RescheduleRes({
            success: json.success,
        });
    }
}