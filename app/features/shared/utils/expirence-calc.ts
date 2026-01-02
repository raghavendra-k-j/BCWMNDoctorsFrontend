import i18n from "@/i18n/i18n";
import { baseNamespace } from "@/i18n/namespaces";

export function calculateExperience(startDate: Date): string {
    const today = new Date();
    const start = new Date(startDate);

    let totalMonths = (today.getFullYear() - start.getFullYear()) * 12
        + today.getMonth() - start.getMonth();

    if (today.getDate() < start.getDate()) totalMonths--;
    if (totalMonths < 0) totalMonths = 0;

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    const parts = [
        years > 0 && i18n.t('units.year', { count: years, ns: baseNamespace }),
        months > 0 && i18n.t('units.month', { count: months, ns: baseNamespace })
    ].filter(Boolean);

    return parts.length ? parts.join(' ') : i18n.t('units.month', { count: 0, ns: baseNamespace });
}