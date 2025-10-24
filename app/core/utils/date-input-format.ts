export function parseInputDateString(dateString: string): Date | null {
    if (!dateString.trim()) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
}

export function formatInputDateString(date: Date | null): string {
    if (!date || isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
}