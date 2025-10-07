// Simplified data structure for doctor availability
export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    avatar?: string;
    color?: string; // For visual distinction
}

// Slot status with semantic colors
export enum SlotStatus {
    AVAILABLE = 'available',     // Free/Open - Emerald/Green
    BOOKED = 'booked',           // Already booked - Blue
    UNAVAILABLE = 'unavailable'  // Break/Not available - Amber
}

// Time slot with continuous duration support
export interface TimeSlot {
    id: string;
    doctorId: string;
    date: string; // YYYY-MM-DD format
    startTime: string; // In minutes from midnight (e.g., 540 = 9:00 AM)
    endTime: string; // In minutes from midnight (e.g., 600 = 10:00 AM)
    status: SlotStatus;
    patientName?: string; // For booked slots
    purpose?: string; // For booked slots
    reason?: string; // For unavailable slots (e.g., "Lunch Break", "Meeting")
}

// Props for the simplified slots view
export interface AppointmentSlotsProps {
    doctors: Doctor[];
    slots: TimeSlot[];
    selectedDate: Date;
    onSlotClick?: (slot: TimeSlot) => void;
    className?: string;
    intervalMinutes?: number; // Time interval for grid lines (default: 30)
    startHour?: number; // Start hour of day (default: 8)
    endHour?: number; // End hour of day (default: 18)
}

// Helper functions
export function minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function timeToMinutes(time: string): number {
    const [hourMin, period] = time.split(' ');
    const [hours, minutes] = hourMin.split(':').map(Number);
    let totalMinutes = minutes;
    
    if (period === 'PM' && hours !== 12) {
        totalMinutes += (hours + 12) * 60;
    } else if (period === 'AM' && hours === 12) {
        totalMinutes += 0;
    } else {
        totalMinutes += hours * 60;
    }
    
    return totalMinutes;
}

export function getSlotStatusColor(status: SlotStatus): string {
    switch (status) {
        case SlotStatus.AVAILABLE:
            return 'bg-success-100 border-success-300 text-success-800';
        case SlotStatus.BOOKED:
            return 'bg-primary-100 border-primary-300 text-primary-800';
        case SlotStatus.UNAVAILABLE:
            return 'bg-neutral-200 border-neutral-400 text-neutral-700';
        default:
            return 'bg-neutral-100 border-neutral-300';
    }
}

export function getSlotStatusLabel(status: SlotStatus): string {
    switch (status) {
        case SlotStatus.AVAILABLE:
            return 'Available';
        case SlotStatus.BOOKED:
            return 'Booked';
        case SlotStatus.UNAVAILABLE:
            return 'Unavailable';
        default:
            return '';
    }
} 