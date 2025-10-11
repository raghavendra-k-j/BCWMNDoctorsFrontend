import type { JsonObject } from "@/core/types/json";
import { UserRoleType } from "./user-role-type";

export class RoleLookupItem {

    public readonly id: number;
    public readonly type: UserRoleType;
    public readonly name: string;

    constructor({ id, type, name }: { id: number; type: UserRoleType; name: string; }) {
        this.id = id;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): RoleLookupItem {
        return new RoleLookupItem({
            id: json.id,
            type: UserRoleType.fromValue(json.type),
            name: json.name,
        });
    }

}