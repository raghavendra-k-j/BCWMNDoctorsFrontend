import { AttendeeRole } from "@/domain/appt/models/meeting-details";

export function getBadgeKeyForRole(role: AttendeeRole): string {
    switch (role) {
        case AttendeeRole.DOCTOR:
            return "attendee_role_doctor";
        case AttendeeRole.PATIENT:
            return "attendee_role_patient";
        case AttendeeRole.CO_HOST:
            return "attendee_role_co_host";
        case AttendeeRole.CO_PARTICIPANT:
            return "attendee_role_co_participant";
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

export function validateGuestName(name: string): string | null {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
        return "guest_name_error_empty";
    }
    if (trimmedName.length < 2) {
        return "guest_name_error_too_short";
    }
    if (trimmedName.length > 50) {
        return "guest_name_error_too_long";
    }
    return null;
}