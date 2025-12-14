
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