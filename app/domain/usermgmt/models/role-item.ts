import type { JsonObject } from "@/core/types/json";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";

export type RoleItemProps = {
    id: number;
    type: StaffRoleType;
    name: string;
    createdAt: Date;
}

export class RoleItem {

    public readonly id: number;
    public readonly type: StaffRoleType;
    public readonly name: string
    public readonly createdAt: Date;

    constructor(props: RoleItemProps) {
        this.id = props.id;
        this.type = props.type;
        this.name = props.name;
        this.createdAt = props.createdAt;
    }

    static fromJson(json: JsonObject): RoleItem {
        return new RoleItem({
            id: json.id,
            type: StaffRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
        });
    }
}