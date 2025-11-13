import type { JsonObject } from "@/core/types/json";

export class AuthToken {
    public readonly type: string;
    public readonly accessToken: string;

    constructor({ type, accessToken }: { type: string; accessToken: string; }) {
        this.type = type;
        this.accessToken = accessToken;
    }

    static fromJson(json: JsonObject): AuthToken {
        return new AuthToken({
            type: json.type,
            accessToken: json.accessToken,
        });
    }

}