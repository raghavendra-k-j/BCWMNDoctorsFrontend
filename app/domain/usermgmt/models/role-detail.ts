import type { JsonObject } from "@/core/types/json";
import { UserRoleType } from "@/domain/common/models/user-role-type";

export class RoleDetail {
    id: number;
    type: UserRoleType;
    name: string;
    createdAt: Date;

    constructor({ id, type, name, createdAt }: { id: number; type: UserRoleType; name: string; createdAt: Date; }) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.createdAt = createdAt;
    }

    static fromJson(json: JsonObject): RoleDetail {
        return new RoleDetail({
            id: json.id,
            type: UserRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
        });
    }


}