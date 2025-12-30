export const AVATAR_COLORS = [
    { bg: "#047857", text: "#ffffff" }, // emerald-700
    { bg: "#1d4ed8", text: "#ffffff" }, // blue-700
    { bg: "#b91c1c", text: "#ffffff" }, // red-700
    { bg: "#7e22ce", text: "#ffffff" }, // purple-700
    { bg: "#be185d", text: "#ffffff" }, // pink-700
    { bg: "#4338ca", text: "#ffffff" }, // indigo-700
    { bg: "#0e7490", text: "#ffffff" }, // cyan-700
    { bg: "#0f766e", text: "#ffffff" }, // teal-700
    { bg: "#15803d", text: "#ffffff" }, // green-700
    { bg: "#c2410c", text: "#ffffff" }, // orange-700
    { bg: "#a16207", text: "#ffffff" }, // yellow-700
    { bg: "#374151", text: "#ffffff" }, // gray-700
    { bg: "#334155", text: "#ffffff" }, // slate-700
    { bg: "#3f3f46", text: "#ffffff" }, // zinc-700
    { bg: "#44403c", text: "#ffffff" }, // stone-700
];

export const getColorForId = (id: string) => {
    const hash = hashString(String(id));
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

export function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
