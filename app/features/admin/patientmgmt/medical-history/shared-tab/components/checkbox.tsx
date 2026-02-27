import { cn } from "@/ui/utils/cn";

interface CheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    label?: string;
    onClick?: (e: React.MouseEvent) => void;
    accentColor?: "red" | "primary";
}

const accentColorClasses = {
    red: "text-red-600 focus:ring-red-400 accent-red-600",
    primary: "text-primary-600 focus:ring-primary-400 accent-primary-600",
};

export function Checkbox({ checked, onChange, disabled, label, accentColor = "red" }: CheckboxProps) {
    return (
        <label className={cn("flex items-center gap-2", !disabled && "cursor-pointer", disabled && "cursor-not-allowed")}>
            <span className={cn("inline-flex items-center justify-center p-2 rounded-md", !disabled && "hover:bg-black/5 active:bg-black/10")}>
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    disabled={disabled}
                    className={cn(
                        "w-4 h-4 rounded border-gray-300 focus:ring-2 focus:ring-offset-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                        accentColorClasses[accentColor]
                    )}
                />
            </span>
            {label && <span className="text-default text-sm disabled:text-neutral-400">{label}</span>}
        </label>
    );
}
