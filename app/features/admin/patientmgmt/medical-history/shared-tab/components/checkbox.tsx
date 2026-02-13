import { cn } from "@/ui/utils/cn";

interface CheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    label?: string;
    onClick?: (e: React.MouseEvent) => void;
}

export function Checkbox({ checked, onChange, disabled, label }: CheckboxProps) {
    return (
        <label className={cn("flex items-center gap-2", !disabled && "cursor-pointer", disabled && "cursor-not-allowed")}>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
                className="w-3.5 h-3.5 rounded border-gray-300 text-primary-500 focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 disabled:opacity-40 disabled:cursor-not-allowed accent-primary-500"
            />
            {label && <span className="text-default text-sm disabled:text-neutral-400">{label}</span>}
        </label>
    );
}
