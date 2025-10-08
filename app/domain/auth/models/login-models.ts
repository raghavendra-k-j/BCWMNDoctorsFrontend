import type { JsonObject } from "@/core/types/json";
import type { AuthToken } from "@/domain/common/models/auth-token";
import type { CurrentUser } from "@/domain/common/models/current-user";

export class LoginReq {
    public readonly identifier: string;
    public readonly password: string;
    public readonly rememberMe: boolean;


    constructor({ identifier, password, rememberMe }: { identifier: string; password: string; rememberMe: boolean }) {
        this.identifier = identifier;
        this.password = password;
        this.rememberMe = rememberMe;
    }

    toJson(): JsonObject {
        return {
            identifier: this.identifier,
            password: this.password
        };
    }
}

export class LoginRes {

    public readonly currentUser: CurrentUser;
    public readonly accessToken: AuthToken;

    constructor({ currentUser, accessToken }: { currentUser: CurrentUser; accessToken: AuthToken }) {
        this.currentUser = currentUser;
        this.accessToken = accessToken;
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