export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    avatar?: string;
    services: string[];
    color?: string; // For calendar view
}

// Enum for different slot states
export enum SlotStatus {
    FREE = 'free',                 // Available for booking - white/default
    BUSY = 'busy',                 // Booked appointment - doctor's color
    UNAVAILABLE = 'unavailable',   // Doctor not available - gray
    BREAK = 'break',               // Break time - yellow
    HOLIDAY = 'holiday',           // Holiday - red/pink
    WEEKEND = 'weekend'            // Weekend - light blue (if doctor works)
}

export interface Holiday {
    id: string;
    date: string; // YYYY-MM-DD format
    name: string;
    description?: string;
    recurring?: boolean; // If true, repeats every year
}

export interface TimeSlot {
    time: string;
    date: string;
    doctorId: string;
    status: SlotStatus;
    booking?: {
        id: string;
        patientName: string;
        purpose: string;
        appointmentStatus: 'completed' | 'registered' | 'vital_sign_required' | 'cancelled';
        duration?: number; // in minutes
        startTime?: string;
        endTime?: string;
    };
    reason?: string; // For unavailable/break/holiday - reason text
}

export interface Service {
    id: string;
    name: string;
    description?: string;
}

export type CalendarView = 'day' | 'week';

export interface AppointmentSlotsFilter {
    searchQuery: string;
    selectedServices: string[];
    selectedDoctors: string[];
    dateRange: {
        start: Date;
        end: Date;
    };
    timeRange: {
        start: string;
        end: string;
    };
    showAdvancedFilters: boolean;
}

export interface AppointmentSlotsProps {
    doctors: Doctor[];
    services: Service[];
    slots: TimeSlot[];
    holidays: Holiday[];
    selectedDate: Date;
    onDateChange: (date: Date) => void;
    onSlotSelect?: (slot: TimeSlot) => void;
    onAddAppointment?: (doctorId: string, timeSlot: string, date: string) => void;
    className?: string;
    showFilters?: boolean;
    showDateSelector?: boolean;
    showSearch?: boolean;
    timeSlots?: string[];
    compact?: boolean;
    view?: CalendarView;
    onViewChange?: (view: CalendarView) => void;
    doctorsPerPage?: number; // For pagination
}

// Helper functions
export function isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
}

export function isHoliday(date: Date, holidays: Holiday[]): Holiday | null {
    if (!holidays || !Array.isArray(holidays)) {
        return null;
    }
    const dateStr = date.toISOString().split('T')[0];
    return holidays.find(h => {
        if (h.recurring) {
            // Compare month-day only for recurring holidays
            const holidayMonthDay = h.date.substring(5); // MM-DD
            const currentMonthDay = dateStr.substring(5);
            return holidayMonthDay === currentMonthDay;
        }
        return h.date === dateStr;
    }) || null;
}

export function getSlotStatusColor(status: SlotStatus, doctorColor?: string): string {
    switch (status) {
        case SlotStatus.FREE:
            return 'bg-white hover:bg-blue-50 border-gray-200 text-gray-600 hover:border-blue-300';
        case SlotStatus.BUSY:
            return doctorColor || 'bg-blue-500/10 text-blue-700 border-blue-500/20 hover:bg-blue-500/20';
        case SlotStatus.UNAVAILABLE:
            return 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed';
        case SlotStatus.BREAK:
            return 'bg-yellow-50 text-yellow-700 border-yellow-200';
        case SlotStatus.HOLIDAY:
            return 'bg-red-50 text-red-600 border-red-200';
        case SlotStatus.WEEKEND:
            return 'bg-blue-50 text-blue-600 border-blue-200';
        default:
            return 'bg-white border-gray-200';
    }
}

export function getSlotStatusLabel(status: SlotStatus, holiday?: Holiday): string {
    switch (status) {
        case SlotStatus.FREE:
            return 'Available';
        case SlotStatus.BUSY:
            return 'Booked';
        case SlotStatus.UNAVAILABLE:
            return 'Unavailable';
        case SlotStatus.BREAK:
            return 'Break';
        case SlotStatus.HOLIDAY:
            return holiday?.name || 'Holiday';
        case SlotStatus.WEEKEND:
            return 'Weekend';
        default:
            return '';
    }
} 