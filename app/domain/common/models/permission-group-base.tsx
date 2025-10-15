import type { JsonObject } from "@/core/types/json";
import { PermissionBase } from "./permission-base";

export class PermissionGroupBase {

    public readonly id: string;
    public readonly name: string;
    public readonly permissions: PermissionBase[];

    constructor({ id, name, permissions }: { id: string; name: string; permissions: PermissionBase[] }) {
        this.id = id;
        this.name = name;
        this.permissions = permissions;
    }

    static fromJson(json: JsonObject): PermissionGroupBase {
        return new PermissionGroupBase({
            id: json.id,
            name: json.name,
            permissions: (json.permissions as JsonObject[]).map((e) => PermissionBase.fromJson(e)),
        });
    }

}