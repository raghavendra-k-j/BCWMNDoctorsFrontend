import { type LucideIcon } from "lucide-react";

interface StatsCardProps {
    title: string;
    value: number;
    icon: LucideIcon;
    variant?: "default" | "success" | "warning" | "danger";
}

const variantStyles = {
    default: "bg-primary-100 text-primary-700",
    success: "bg-success-100 text-success-700",
    warning: "bg-warning-100 text-warning-700",
    danger: "bg-error-100 text-error-700",
};

export function StatsCard({ title, value, icon: Icon, variant = "default" }: StatsCardProps) {
    return (
        <div className="bg-surface rounded-lg p-4 border border-default hover:shadow-md hover:border-strong transition-all cursor-pointer">
            <div className="flex items-start gap-3">
                <div className={`shrink-0 rounded-lg p-2 ${variantStyles[variant]}`}>
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-secondary uppercase tracking-wide truncate">{title}</p>
                    <p className="text-2xl font-bold text-default mt-1">{value}</p>
                </div>
            </div>
        </div>
    );
}
