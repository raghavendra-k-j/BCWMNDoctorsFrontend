import type { JsonObject } from "@/core/types/json";

export class PermissionBase {
    public readonly id: string;
    public readonly name: string;

    constructor({ id, name }: { id: string; name: string }) {
        this.id = id;
        this.name = name;
    }

    static fromJson(json: JsonObject): PermissionBase {
        return new PermissionBase({
            id: json.id,
            name: json.name,
        });
    }

}