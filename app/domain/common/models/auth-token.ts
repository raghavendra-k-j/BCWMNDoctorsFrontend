import type { JsonObject } from "@/core/types/json";

export class AuthToken {
    public readonly accessToken: string;
    public readonly refreshToken: string;

    constructor({ accessToken, refreshToken }: { accessToken: string; refreshToken: string }) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }

    static fromJson(json: JsonObject): AuthToken {
        return new AuthToken({
            accessToken: json.accessToken,
            refreshToken: json.refreshToken
        });
    }
}