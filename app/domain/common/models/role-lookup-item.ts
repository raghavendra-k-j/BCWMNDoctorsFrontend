import type { JsonObject } from "@/core/types/json";
import { StaffRoleType } from "./staff-role-type";

export class RoleLookupItem {

    public readonly id: number;
    public readonly type: StaffRoleType;
    public readonly name: string;

    constructor({ id, type, name }: { id: number; type: StaffRoleType; name: string; }) {
        this.id = id;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): RoleLookupItem {
        return new RoleLookupItem({
            id: json.id,
            type: StaffRoleType.fromValue(json.type),
            name: json.name,
        });
    }

}