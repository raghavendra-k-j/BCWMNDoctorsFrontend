import { cn } from "@/ui/utils/cn";

interface CalendarAvatarProps {
    date: Date;
    sizeClass?: string;
    textSizeClass?: string;
    className?: string;
}

const colorOptions = [
    { bg: "bg-emerald-400", text: "text-white" },
    { bg: "bg-blue-400", text: "text-white" },
    { bg: "bg-red-400", text: "text-white" },
    { bg: "bg-purple-400", text: "text-white" },
    { bg: "bg-pink-400", text: "text-white" },
    { bg: "bg-indigo-400", text: "text-white" },
    { bg: "bg-cyan-400", text: "text-white" },
    { bg: "bg-teal-400", text: "text-white" },
    { bg: "bg-green-400", text: "text-black" },
    { bg: "bg-orange-400", text: "text-black" },
    { bg: "bg-yellow-400", text: "text-black" },
    { bg: "bg-gray-400", text: "text-black" },
    { bg: "bg-slate-400", text: "text-black" },
    { bg: "bg-zinc-400", text: "text-black" },
    { bg: "bg-stone-400", text: "text-black" },
];

function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
}

export function CalendarAvatar({ date, sizeClass = "w-8 h-8", textSizeClass = "text-sm", className }: CalendarAvatarProps) {
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });

    const hash = hashString(date.toDateString());
    const colorIndex = hash % colorOptions.length;
    const { bg, text } = colorOptions[colorIndex];

    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center rounded-lg font-semibold relative",
                sizeClass,
                bg,
                text,
                textSizeClass,
                className
            )}
        >
            <span>{day}</span>
            <span className="text-xs">{month}</span>
        </div>
    );
}