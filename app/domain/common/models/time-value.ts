import type { JsonObject } from "@/core/types/json";

export class TimeValue {

    public readonly hours: number;
    public readonly minutes: number;

    constructor(hours: number, minutes: number) {
        this.hours = hours;
        this.minutes = minutes;
    }

    get totalMinutes(): number {
        return this.hours * 60 + this.minutes;
    }

    isBefore(other: TimeValue): boolean {
        return this.totalMinutes < other.totalMinutes;
    }

    isAfter(other: TimeValue): boolean {
        return this.totalMinutes > other.totalMinutes;
    }

    static fromJson(json: JsonObject): TimeValue {
        return new TimeValue(json.hours, json.minutes);
    }

    static from24Format(time: string): TimeValue {
        const [hoursStr, minutesStr] = time.split(':');
        const hours = parseInt(hoursStr, 10);
        const minutes = parseInt(minutesStr, 10);
        return new TimeValue(hours, minutes);
    }
}