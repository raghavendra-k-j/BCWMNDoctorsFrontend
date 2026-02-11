// components/CollapseButton.tsx
import { clsx } from "clsx";

interface CollapseButtonProps {
    collapsed: boolean;
    onToggle: () => void;
    position?: string;
}

export function CollapseButton({
    collapsed,
    onToggle,
    position = "-left-3 top-6"
}: CollapseButtonProps) {
    return (
        <button
            type="button"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={onToggle}
            className={clsx(
                `absolute z-50 h-7 w-7 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition duration-300 transform hover:scale-110 hover:-rotate-12`,
                position,
                !collapsed && "border border-gray-200"
            )}
        >
            <span
                className={clsx(
                    "block w-0 h-0 border-y-[6px] border-y-transparent",
                    collapsed
                        ? "border-l-[8px] border-l-blue-600"
                        : "border-r-[8px] border-r-blue-600"
                )}
            />
        </button>
    );
}