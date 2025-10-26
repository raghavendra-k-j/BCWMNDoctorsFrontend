import type { JsonObject } from "@/core/types/json";

export type CancellationResProps = {
    success: boolean;
};

export class CancellationRes {
    public readonly success: boolean;

    constructor(props: CancellationResProps) {
        this.success = props.success;
    }

    static fromJson(json: JsonObject): CancellationRes {
        return new CancellationRes({
            success: json.success,
        });
    }
}