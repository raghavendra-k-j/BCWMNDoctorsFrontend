export function formatFullName(firstName: string, lastName: string | null | undefined): string {
    return lastName ? `${firstName} ${lastName}` : firstName;
}

export function formatMiddleDotSeparated(...args: (string | null | undefined)[]): string {
    return args.filter((arg): arg is string => typeof arg === 'string' && arg.length > 0).join(' · ');
}
