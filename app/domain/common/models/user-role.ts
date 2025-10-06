import type { JsonObject } from "@/core/types/json";

export class UserRole {
    public readonly id: number;
    public readonly name: string;

    constructor({ id, name }: { id: number; name: string }) {
        this.id = id;
        this.name = name;
    }

    static fromJson(json: JsonObject): UserRole {
        return new UserRole({
            id: json.id,
            name: json.name
        });
    }
}