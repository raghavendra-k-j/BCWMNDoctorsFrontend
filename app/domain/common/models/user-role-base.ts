import type { JsonObject } from "@/core/types/json";
import { UserRoleType } from "./user-role-type";

export class UserRoleBase {
    public readonly id: number;
    public readonly name: string;

    constructor({ id, name }: { id: number; name: string }) {
        this.id = id;
        this.name = name;
    }

    static fromJson(json: JsonObject): UserRoleBase {
        return new UserRoleBase({
            id: json.id,
            name: json.name
        });
    }

    get type() {
        return UserRoleType.DOCTOR;
    }
    


    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name
        };
    }

}