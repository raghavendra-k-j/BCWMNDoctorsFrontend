export function formatApptLeadTime(minutes: number, isShort: boolean = true): string {
    const safeMinutes = Math.max(0, Math.floor(minutes));

    if (safeMinutes === 0) {
        return isShort ? '0m' : '0 minutes';
    }

    const hours = Math.floor(safeMinutes / 60);
    const remainingMinutes = safeMinutes % 60;

    if (isShort) {
        const shortParts: string[] = [];
        if (hours > 0) {
            shortParts.push(`${hours}h`);
        }
        if (remainingMinutes > 0 || shortParts.length === 0) {
            shortParts.push(`${remainingMinutes}m`);
        }
        return shortParts.join(' ');
    }

    const longParts: string[] = [];
    if (hours > 0) {
        longParts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
    }
    if (remainingMinutes > 0 || longParts.length === 0) {
        longParts.push(`${remainingMinutes} ${remainingMinutes === 1 ? 'minute' : 'minutes'}`);
    }
    return longParts.join(' ');
}
