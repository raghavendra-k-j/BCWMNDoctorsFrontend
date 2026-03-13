export function formatFullName(
    firstName: string,
    lastName: string | null | undefined,
    prefix?: string | null
): string {
    const fullName = lastName ? `${firstName} ${lastName}` : firstName;
    return prefix ? `${prefix.endsWith('.') ? prefix : `${prefix}.`} ${fullName}` : fullName;
}

export function formatMiddleDotSeparated(...args: (string | null | undefined)[]): string {
    return args.filter((arg): arg is string => typeof arg === 'string' && arg.length > 0).join(' · ');
}


export function formatUsername(username: string) {
    return `@${username}`;
}
