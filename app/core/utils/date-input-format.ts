
/* Converts a date string returned by the DateInput component (YYYY-MM-DD) to a Date object, 
interpreted in the browser's local timezone.
*/
export function parseInputDateString(dateString: string): Date | null {
    if (!dateString.trim()) return null;
    const localDateString = `${dateString}T00:00`;
    const date = new Date(localDateString);
    return isNaN(date.getTime()) ? null : date;
}

/* Converts a Date object to a date string in the format YYYY-MM-DD,
using the date's values in the local timezone.
*/
export function formatInputDateString(date: Date | null): string {
    if (!date || isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate;
}

/* TimeValue represents a time with hours and minutes. */
export interface TimeValue {
    hours: number;
    minutes: number;
}

/* Parses a time string in HH:MM format and returns a TimeValue object.
   Returns null if the string is empty or invalid.
*/
export function parseInputTimeString(timeString: string): TimeValue | null {
    if (!timeString.trim()) return null;
    
    const [hoursStr, minutesStr] = timeString.split(':');
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);
    
    if (isNaN(hours) || isNaN(minutes)) return null;
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    
    return { hours, minutes };
}

/* Converts a TimeValue object to a time string in HH:MM format.
   Returns empty string if the value is null.
*/
export function formatInputTimeString(time: TimeValue | null): string {
    if (!time) return '';
    const hours = time.hours.toString().padStart(2, '0');
    const minutes = time.minutes.toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}
