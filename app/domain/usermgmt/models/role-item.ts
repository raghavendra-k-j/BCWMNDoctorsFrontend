import type { JsonObject } from "@/core/types/json";
import { UserRoleType } from "@/domain/common/models/user-role-type";

export type RoleItemProps = {
    id: number;
    type: UserRoleType;
    name: string;
    createdAt: Date;
}

export class RoleItem {

    public readonly id: number;
    public readonly type: UserRoleType;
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
            type: UserRoleType.fromValue(json.type),
            name: json.name,
            createdAt: new Date(json.createdAt),
        });
    }
}