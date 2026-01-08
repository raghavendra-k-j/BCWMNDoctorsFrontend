import { useEffect, useState } from "react";
import { cn } from "@/ui/utils/cn";
import { getColorForId, getInitials } from "@/features/shared/const/avatar-colors";

interface AvatarProps {
    id: string;
    name?: string;
    imageUrl?: string | null;
    sizeClass?: string;
    textSizeClass?: string;
    className?: string;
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

    const { bg, text } = getColorForId(id);
    const initials = name ? getInitials(name) : String(id).slice(0, 1).toUpperCase();

    if (!shouldShowImage) {
        return (
            <div
                className={cn(
                    "flex items-center justify-center font-semibold select-none rounded-(--avatar-radius)",
                    sizeClass,
                    textSizeClass,
                    className
                )}
                style={{ 
                    backgroundColor: bg, 
                    color: text
                }}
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
            className={cn("object-cover rounded-(--avatar-radius)", sizeClass, className)}
            onError={() => setImgFailed(true)}
            onLoad={() => setImgFailed(false)}
        />
    );
}
