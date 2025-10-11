import { useEffect } from "react";

export function useEscapeKey({ callback, active }: { callback: () => void; active: boolean; }) {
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
