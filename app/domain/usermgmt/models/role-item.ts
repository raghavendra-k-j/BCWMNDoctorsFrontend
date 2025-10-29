import type { JsonObject } from "@/core/types/json";
import { AdminRoleType } from "@/domain/common/models/user-role-type";

export type RoleItemProps = {
    id: number;
    type: AdminRoleType;
    name: string;
    createdAt: Date;
}

export class RoleItem {

    public readonly id: number;
    public readonly type: AdminRoleType;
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
            type: AdminRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
        });
    }
}