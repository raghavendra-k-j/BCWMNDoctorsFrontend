export function formatSlotTime(slot: { startTime: { hours: number; minutes: number } }) {
    const period = slot.startTime.hours >= 12 ? 'PM' : 'AM';
    const displayHour = slot.startTime.hours === 0 ? 12 : slot.startTime.hours > 12 ? slot.startTime.hours - 12 : slot.startTime.hours;
    return `${displayHour}:${slot.startTime.minutes.toString().padStart(2, '0')} ${period}`;
}