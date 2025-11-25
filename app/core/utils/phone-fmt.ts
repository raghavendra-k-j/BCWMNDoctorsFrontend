export function formatPhone(phoneNumber: string) {
    return phoneNumber;
}

export function formatPhoneSafe(phoneNumber: string | null | undefined) {
    if(!phoneNumber) return;
    return formatPhone(phoneNumber);
}