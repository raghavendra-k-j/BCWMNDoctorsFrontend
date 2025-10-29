import type { JsonObject } from "@/core/types/json";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";

export class RoleDetail {
    id: number;
    type: StaffRoleType;
    name: string;
    createdAt: Date;
    permissionIds: Set<string>;

    constructor({ id, type, name, createdAt, permissionIds }: { id: number; type: StaffRoleType; name: string; createdAt: Date; permissionIds: Set<string>; }) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.createdAt = createdAt;
        this.permissionIds = permissionIds;
    }

    static fromJson(json: JsonObject): RoleDetail {
        return new RoleDetail({
            id: json.id,
            type: StaffRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
            permissionIds: new Set(json.permissionIds as string[]),
        });
    }


}