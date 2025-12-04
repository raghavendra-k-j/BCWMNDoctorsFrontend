import { useEffect, useState } from "react";
import { cn } from "@/ui/utils/cn";

interface AvatarProps {
    id: string;
    name?: string;
    imageUrl?: string | null;
    sizeClass?: string;
    textSizeClass?: string;
    className?: string;
}

export const getColorForId = (id: string) => {
    const hash = hashString(String(id));
    return avatarColorOptions[hash % avatarColorOptions.length];
}

export const avatarColorOptions = [
    { bg: "bg-emerald-500", text: "text-white" },
    { bg: "bg-blue-500", text: "text-white" },
    { bg: "bg-red-500", text: "text-white" },
    { bg: "bg-purple-500", text: "text-white" },
    { bg: "bg-pink-500", text: "text-white" },
    { bg: "bg-indigo-500", text: "text-white" },
    { bg: "bg-cyan-500", text: "text-white" },
    { bg: "bg-teal-500", text: "text-white" },
    { bg: "bg-green-500", text: "text-white" },
    { bg: "bg-orange-500", text: "text-white" },
    { bg: "bg-yellow-400", text: "text-black" },
    { bg: "bg-gray-500", text: "text-white" },
    { bg: "bg-slate-500", text: "text-white" },
    { bg: "bg-zinc-500", text: "text-white" },
    { bg: "bg-stone-500", text: "text-white" },
];

function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
    id,
    name,
    imageUrl,
    sizeClass = "w-8 h-8",
    textSizeClass = "text-sm",
    className,
}: AvatarProps) {
    const [imgFailed, setImgFailed] = useState(false);
    const shouldShowImage = !!imageUrl && !imgFailed;

    useEffect(() => {
        setImgFailed(false);
    }, [imageUrl, id]);

    const hash = hashString(String(id));
    const { bg, text } = avatarColorOptions[hash % avatarColorOptions.length];
    const initials = name ? getInitials(name) : String(id).slice(0, 1).toUpperCase();

    if (!shouldShowImage) {
        return (
            <div
                className={cn(
                    "flex items-center justify-center rounded-full font-semibold select-none",
                    sizeClass,
                    bg,
                    text,
                    textSizeClass,
                    className
                )}
                aria-hidden="true"
            >
                {initials}
            </div>
        );
    }

    return (
        <img
            src={imageUrl as string}
            alt={name ? `${name} avatar` : `${id} avatar`}
            className={cn("rounded-full object-cover", sizeClass, className)}
            onError={() => setImgFailed(true)}
            onLoad={() => setImgFailed(false)}
        />
    );
}
