import { AttendeeRole } from "@/domain/appt/models/meeting-details";

export function getBadgeKeyForRole(role: AttendeeRole): string {
    switch (role) {
        case AttendeeRole.DOCTOR:
            return "roles.doctor";
        case AttendeeRole.PATIENT:
            return "roles.patient";
        case AttendeeRole.GUEST:
            return "roles.guest";
        default:
            throw new Error("Invalid attendee role");
    }
}

export const formatApptDateTime = (date: Date) => {
    const formattedDate = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(date);
    const formattedTime = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "numeric",
        hour12: true
    }).format(date);
    return { formattedDate, formattedTime };
};

export const formatApptTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "numeric",
        hour12: true
    }).format(date);
};

export const formatDuration = (startDate: Date, endDate: Date) => {
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    
    if (hours > 0 && mins > 0) {
        return `${hours}h ${mins}m`;
    } else if (hours > 0) {
        return `${hours}h`;
    } else {
        return `${mins}m`;
    }
};



/**
 * Format schedule for host/co-host view.
 * Shows date on one line, time range with duration on another.
 * Example: 
 *   Date: "Sat, Dec 7, 2024"
 *   Time: "10:00 AM - 10:30 AM (30m)"
 */
export const formatScheduleForHost = (startDate: Date, endDate: Date) => {
    const { formattedDate } = formatApptDateTime(startDate);
    const startTime = formatApptTime(startDate);
    const endTime = formatApptTime(endDate);
    const duration = formatDuration(startDate, endDate);
    
    return {
        dateText: formattedDate,
        timeText: `${startTime} - ${endTime} (${duration})`
    };
};

/**
 * Format schedule for patient/co-participant view.
 * Shows date on one line, start time on another (no end time or duration).
 * Example:
 *   Date: "Sat, Dec 7, 2024"
 *   Time: "10:00 AM"
 */
export const formatScheduleForParticipant = (startDate: Date) => {
    const { formattedDate } = formatApptDateTime(startDate);
    const startTime = formatApptTime(startDate);
    
    return {
        dateText: formattedDate,
        timeText: startTime
    };
};

/**
 * Format appoinment date and time based on the role of the user.
 * Example for Doctor: "Wed, Feb 25, 2026 12:30 AM - 01:30 AM"
 * Example for others: "Wed, Feb 25, 2026 12:30 AM"
 */
export const formatApptDateTimeRange = (startDate: Date, endDate: Date, isDoctor: boolean) => {
    const { formattedDate, formattedTime } = formatApptDateTime(startDate);
    if (isDoctor) {
        const endTime = formatApptTime(endDate);
        return `${formattedDate} ${formattedTime} - ${endTime}`;
    }
    return `${formattedDate} ${formattedTime}`;
};