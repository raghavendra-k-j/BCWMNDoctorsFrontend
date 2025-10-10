import type { JsonObject } from "@/core/types/json";

export class LoginReq {
    public readonly identifier: string;
    public readonly password: string;

    constructor({ identifier, password }: { identifier: string; password: string;}) {
        this.identifier = identifier;
        this.password = password;
    }

    toJson(): JsonObject {
        return {
            identifier: this.identifier,
            password: this.password
        };
    }
}

export class SavedCredentials {
    public readonly identifier: string;
    public readonly password: string;

    constructor({ identifier, password }: { identifier: string; password: string }) {
        this.identifier = identifier;
        this.password = password;
    }

}