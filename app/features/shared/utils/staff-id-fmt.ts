export function formatStaffUsername(username: string) {
    return `@${username}`;
}

export function formatStaffName(firstName: string, lastName: string | null | undefined) {
    if (lastName && lastName.trim().length > 0) {
        return `${firstName} ${lastName}`;
    }
    return firstName;
}