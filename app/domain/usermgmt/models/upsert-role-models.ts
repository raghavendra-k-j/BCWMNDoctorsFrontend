import type { JsonObject } from "@/core/types/json";

export class UpsertRoleReq {
    id: number | null;
    name: string;
    permissionIds: string[];

    constructor({ id, name, permissionIds }: { id: number | null; name: string; permissionIds: string[] }) {
        this.id = id;
        this.name = name;
        this.permissionIds = permissionIds;
        this.permissionIds = permissionIds;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name,
            permissionIds: this.permissionIds
            name: this.name,
            permissionIds: this.permissionIds
        };
    }
}