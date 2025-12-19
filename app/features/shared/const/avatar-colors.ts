export const AVATAR_COLORS = [
    { bg: "#10b981", text: "#ffffff" }, // emerald-500
    { bg: "#3b82f6", text: "#ffffff" }, // blue-500
    { bg: "#ef4444", text: "#ffffff" }, // red-500
    { bg: "#a855f7", text: "#ffffff" }, // purple-500
    { bg: "#ec4899", text: "#ffffff" }, // pink-500
    { bg: "#6366f1", text: "#ffffff" }, // indigo-500
    { bg: "#06b6d4", text: "#ffffff" }, // cyan-500
    { bg: "#14b8a6", text: "#ffffff" }, // teal-500
    { bg: "#22c55e", text: "#ffffff" }, // green-500
    { bg: "#f97316", text: "#ffffff" }, // orange-500
    { bg: "#facc15", text: "#000000" }, // yellow-400
    { bg: "#6b7280", text: "#ffffff" }, // gray-500
    { bg: "#64748b", text: "#ffffff" }, // slate-500
    { bg: "#71717a", text: "#ffffff" }, // zinc-500
    { bg: "#78716c", text: "#ffffff" }, // stone-500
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
