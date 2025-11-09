import type { JsonObject } from "@/core/types/json";

export class PhoneNumber {
    public readonly countryCode: string;
    public readonly localNumber: string;

    constructor(params: {
        localNumber: string;
        countryCode: string
    }) {
        this.countryCode = params.countryCode;
        this.localNumber = params.localNumber;
    }

    static fromJson(json: JsonObject): PhoneNumber {
        return new PhoneNumber({
            countryCode: json.countryCode as string,
            localNumber: json.localNumber as string,
        });
    }

    toJson(): JsonObject {
        return {
            countryCode: this.countryCode,
            localNumber: this.localNumber,
        };
    }

    get international(): string {
        return `${this.countryCode}${this.localNumber}`;
    }

    get national(): string {
        return this.localNumber;
    }
}
