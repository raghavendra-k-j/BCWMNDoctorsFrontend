import type { JsonObject } from "@/core/types/json";

export class LoginReq {
    public readonly identifier: string;
    public readonly password: string;
    public readonly facilityId: number;
    public readonly branchId: number;

    constructor({ identifier, password, facilityId, branchId }: { identifier: string; password: string; facilityId: number; branchId: number;}) {
        this.identifier = identifier;
        this.password = password;
        this.facilityId = facilityId;
        this.branchId = branchId;
    }

    toJson(): JsonObject {
        return {
            identifier: this.identifier,
            password: this.password,
            facilityId: this.facilityId,
            branchId: this.branchId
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