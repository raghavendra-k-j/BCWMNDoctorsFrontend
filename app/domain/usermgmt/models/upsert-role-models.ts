import type { JsonObject } from "@/core/types/json";

export class CreateRoleReq {
    name: string;

    constructor({ name }: { name: string }) {
        this.name = name;
    }

    toJson(): JsonObject {
        return {
            name: this.name
        };
    }
}

export class UpdateRoleReq {

    id: number;
    name: string;

    constructor({ id, name }: { id: number; name: string }) {
        this.id = id;
        this.name = name;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name
        };
    }
}