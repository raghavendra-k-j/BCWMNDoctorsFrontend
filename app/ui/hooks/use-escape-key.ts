import { useEffect } from "react";

interface UseEscapeKeyProps {
    callback: () => void;
    active: boolean;
}

export function useEscapeKey({ callback, active }: UseEscapeKeyProps) {
    useEffect(() => {
        if (!active) return;

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                callback();
            }
        };

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [callback, active]);
}
