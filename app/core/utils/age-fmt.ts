export const formatAge = (ageInYears: number, ageInMonths: number | null): string => {
    if (ageInMonths === null) {
        return `${ageInYears}y`;
    }
    return `${ageInYears}y ${ageInMonths}m`;
}