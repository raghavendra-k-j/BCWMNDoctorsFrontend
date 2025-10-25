import { TimeValue } from "../models/time-value";

export function formatTimeValue12h(timeValue: TimeValue): string {
    const period = timeValue.hours >= 12 ? 'PM' : 'AM';
    const hours12 = timeValue.hours % 12 === 0 ? 12 : timeValue.hours % 12;
    const minutesStr = timeValue.minutes.toString().padStart(2, '0');
    return `${hours12}:${minutesStr} ${period}`;
}

export function formatTimeValue24h(timeValue: TimeValue): string {
    const hoursStr = timeValue.hours.toString().padStart(2, '0');
    const minutesStr = timeValue.minutes.toString().padStart(2, '0');
    return `${hoursStr}:${minutesStr}`;
}
