export const AVATAR_COLORS = [
    { bg: "#34d399", text: "#ffffff" }, // emerald-400
    { bg: "#60a5fa", text: "#ffffff" }, // blue-400
    { bg: "#f87171", text: "#ffffff" }, // red-400
    { bg: "#c084fc", text: "#ffffff" }, // purple-400
    { bg: "#f472b6", text: "#ffffff" }, // pink-400
    { bg: "#818cf8", text: "#ffffff" }, // indigo-400
    { bg: "#22d3ee", text: "#ffffff" }, // cyan-400
    { bg: "#2dd4bf", text: "#ffffff" }, // teal-400
    { bg: "#4ade80", text: "#ffffff" }, // green-400
    { bg: "#fb923c", text: "#ffffff" }, // orange-400
    { bg: "#facc15", text: "#ffffff" }, // yellow-400
    { bg: "#9ca3af", text: "#ffffff" }, // gray-400
    { bg: "#94a3b8", text: "#ffffff" }, // slate-400
    { bg: "#a1a1aa", text: "#ffffff" }, // zinc-400
    { bg: "#a8a29e", text: "#ffffff" }, // stone-400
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
