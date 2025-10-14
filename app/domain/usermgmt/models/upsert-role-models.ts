import type { JsonObject } from "@/core/types/json";

export class CreateRoleReq {
    name: string;
    permissionIds: string[];

    constructor({ name, permissionIds }: { name: string; permissionIds: string[] }) {
        this.name = name;
        this.permissionIds = permissionIds;
    }

    toJson(): JsonObject {
        return {
            name: this.name,
            permissionIds: this.permissionIds
        };
    }
}

export class UpdateRoleReq {

    id: number;
    name: string;
    permissionIds: string[];

    constructor({ id, name, permissionIds }: { id: number; name: string; permissionIds: string[] }) {
        this.id = id;
        this.name = name;
        this.permissionIds = permissionIds;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name,
            permissionIds: this.permissionIds
        };
    }
}