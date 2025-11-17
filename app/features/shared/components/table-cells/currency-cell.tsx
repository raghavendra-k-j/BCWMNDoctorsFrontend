import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export interface AdminCurrencyCellProps {
    value: number | null | undefined;
    currency?: string; // currency code, default 'INR'
    className?: string;
}

export function AdminCurrencyCell({ value, currency = 'INR', className }: AdminCurrencyCellProps) {
    if (value === null || value === undefined || isNaN(Number(value))) {
        return <span className={cn(className)}> - </span>;
    }
    try {
        const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(Number(value));
        return <span className={cn(className)}>{formatted}</span>;
    }
    catch (error) {
        return <span className={cn(className)}>₹{Number(value).toLocaleString()}</span>;
    }
}

export default AdminCurrencyCell;
