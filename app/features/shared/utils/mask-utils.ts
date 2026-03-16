/**
 * Utility functions for masking sensitive identity information (email, phone)
 * so it can be displayed to end users without revealing full details.
 *
 * Examples:
 *   maskEmail("john.doe@gmail.com")   → "jo*****e@gmail.com"
 *   maskPhone("+919876543210")        → "+91******3210"
 */


/**
 * Masks an email address by hiding the middle portion of the local part.
 *
 * Rules:
 * - If local part has ≤ 2 characters → show first char, mask the rest.
 * - Otherwise → show first 2 and last 1 characters of local part, mask the rest.
 * - Domain is always shown in full.
 *
 * @example maskEmail("john.doe@gmail.com")  → "jo*****e@gmail.com"
 * @example maskEmail("ab@gmail.com")        → "a*@gmail.com"
 * @example maskEmail("a@gmail.com")         → "*@gmail.com"
 */
export function maskEmail(email: string): string {
    const atIndex = email.indexOf("@");
    if (atIndex < 0) return email; // not a valid email, return as-is

    const local = email.substring(0, atIndex);
    const domain = email.substring(atIndex); // includes "@"

    if (local.length <= 1) {
        return `*${domain}`;
    }
    if (local.length <= 2) {
        return `${local[0]}*${domain}`;
    }

    const visibleStart = local.substring(0, 2);
    const visibleEnd = local[local.length - 1];
    const maskedLength = local.length - 3;
    return `${visibleStart}${"*".repeat(maskedLength)}${visibleEnd}${domain}`;
}


/**
 * Masks a phone number by hiding middle digits, keeping the country code
 * prefix and the last 4 digits visible.
 *
 * Rules:
 * - If the phone starts with "+" → the "+" and first 2 digits are treated as the prefix.
 * - Otherwise → no prefix is preserved.
 * - The last 4 digits are always shown.
 * - Everything in between is replaced with asterisks.
 * - If the phone is too short to mask meaningfully (≤ 4 digits), it's returned as-is.
 *
 * @example maskPhone("+919876543210")  → "+91******3210"
 * @example maskPhone("9876543210")     → "******3210"
 * @example maskPhone("+1234")          → "+1234"
 */
export function maskPhone(phone: string): string {
    // Strip all non-digit characters except leading "+"
    const hasPlus = phone.startsWith("+");
    const digitsOnly = phone.replace(/\D/g, "");

    if (digitsOnly.length <= 4) {
        return phone; // too short to mask
    }

    const tailLength = 4;
    const tail = digitsOnly.slice(-tailLength);

    if (hasPlus && digitsOnly.length > 6) {
        // Keep country code (first 2 digits after +) visible
        const prefix = `+${digitsOnly.substring(0, 2)}`;
        const maskedLength = digitsOnly.length - 2 - tailLength;
        return `${prefix}${"*".repeat(maskedLength)}${tail}`;
    }

    // No country code — just mask everything except last 4
    const maskedLength = digitsOnly.length - tailLength;
    return `${"*".repeat(maskedLength)}${tail}`;
}
