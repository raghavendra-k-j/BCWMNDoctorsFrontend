import { cn } from "@/ui/utils/cn";
import React from "react";

interface PaymentInfoItemProps {
    label: React.ReactNode;
    value?: React.ReactNode;
    labelClassName?: string;
    valueClassName?: string;
    containerClassName?: string;
}

export function PaymentInfoItem({ label, value, labelClassName = "text-base-m", valueClassName = "text-base-m font-semibold", containerClassName }: PaymentInfoItemProps) {
    return (
        <div className={cn("flex items-center justify-between py-2 px-4", containerClassName)}>
            <div className={cn(labelClassName)}>{label}</div>
            <div className={cn(valueClassName)}>{value || "-"}</div>
        </div>
    );
}