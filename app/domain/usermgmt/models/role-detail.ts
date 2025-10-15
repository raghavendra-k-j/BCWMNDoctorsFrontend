import type { JsonObject } from "@/core/types/json";
import { UserRoleType } from "@/domain/common/models/user-role-type";

export class RoleDetail {
    id: number;
    type: UserRoleType;
    name: string;
    createdAt: Date;
    permissionIds: Set<string>;

    constructor({ id, type, name, createdAt, permissionIds }: { id: number; type: UserRoleType; name: string; createdAt: Date; permissionIds: Set<string>; }) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.createdAt = createdAt;
        this.permissionIds = permissionIds;
    }

    static fromJson(json: JsonObject): RoleDetail {
        return new RoleDetail({
            id: json.id,
            type: UserRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
            permissionIds: new Set(json.permissionIds as string[]),
        });
    }


}