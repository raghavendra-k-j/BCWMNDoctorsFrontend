import type { JsonObject } from "@/core/types/json";
import { AdminRoleType } from "./user-role-type";

export class RoleLookupItem {

    public readonly id: number;
    public readonly type: AdminRoleType;
    public readonly name: string;

    constructor({ id, type, name }: { id: number; type: AdminRoleType; name: string; }) {
        this.id = id;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): RoleLookupItem {
        return new RoleLookupItem({
            id: json.id,
            type: AdminRoleType.fromValue(json.type),
            name: json.name,
        });
    }

}