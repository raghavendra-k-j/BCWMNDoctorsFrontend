export function formatFullName(firstName: string, lastName: string | null): string {
    return lastName ? `${firstName} ${lastName}` : firstName;
}