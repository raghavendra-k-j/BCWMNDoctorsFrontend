import type { JsonObject } from "@/core/types/json";
import type { UserId } from "@/domain/common/types/user-id";

export type RoleItemProps = {
    id: number;
    name: string;
    createdById: UserId;
    createdAt: Date;
}

export class RoleItem {

    public readonly id: number;
    public readonly name: string
    public readonly createdById: UserId;
    public readonly createdAt: Date;

    constructor(props: RoleItemProps) {
        this.id = props.id;
        this.name = props.name;
        this.createdById = props.createdById;
        this.createdAt = props.createdAt;
    }

    static fromJson(json: JsonObject): RoleItem {
        return new RoleItem({
            id: json.id,
            name: json.name,
            createdById: json.createdById,
            createdAt: new Date(json.createdAt),
        });
    }
}