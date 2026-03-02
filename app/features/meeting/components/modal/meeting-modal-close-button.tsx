"use client";

import { baseNamespace } from "@/i18n/namespaces";
import { DialogClose } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

export type MeetingModalCloseButtonProps = {
    /** Additional class names */
    className?: string;
};

export function MeetingModalCloseButton({ className }: MeetingModalCloseButtonProps) {
    const { t } = useTranslation([baseNamespace]);

    return (
        <DialogClose className={cn(
            "absolute right-4 top-4 p-2 rounded-full cursor-pointer",
            "hover:bg-(--meeting-hover) transition-colors",
            "focus:outline-none disabled:pointer-events-none outline-none",
            "text-(--meeting-text-secondary) hover:text-(--meeting-text-strong)",
            className
        )}>
            <X className="size-5" />
            <span className="sr-only">{t("actions.close")}</span>
        </DialogClose>
    );
}
