import type { JsonObject } from "@/core/types/json";

export class UserRoleBase {
    public readonly id: number;
    public readonly name: string;

    constructor({ id, name }: { id: number; name: string }) {
        this.id = id;
        this.name = name;
    }

    static fromJson(json: JsonObject): UserRoleBase {
        return new UserRoleBase({
            id: json.id,
            name: json.name
        });
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name
        };
    }

}