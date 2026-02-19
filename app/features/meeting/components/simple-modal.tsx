"use client";

import { baseNamespace, meetingNamespace } from "@/i18n/namespaces";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle
} from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "./button";

export type SimpleModalProps = {
    icon: ReactNode;
    titleKey: string;
    descriptionKey: string;
    onClose: () => void;
    buttonKey: string;
    buttonAction: () => void;
    dismissible?: boolean;
};

export function SimpleModalIcon({ icon, className }: { icon: ReactNode, className?: string }) {
    return (
        <div className={cn("size-16 rounded-full flex items-center justify-center p-3.5", className)}>
            {icon}
        </div>
    );
}

export function SimpleModal({ icon, titleKey, descriptionKey, onClose, buttonKey, buttonAction, dismissible }: SimpleModalProps) {
    const { t } = useTranslation([meetingNamespace, baseNamespace]);

    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen && onClose) onClose(); }}>
            <DialogContent
                overlayClassName="bg-(--meeting-modal-overlay-bg)"
                className={cn(
                    `relative max-w-[420px] gap-0 p-8
                     bg-(--meeting-surface) border-(--meeting-appbar-border) rounded-2xl
                     shadow-(--meeting-modal-shadow)`
                )}
                onEscapeKeyDown={dismissible ? undefined : (e) => { e.preventDefault(); }}
                onPointerDownOutside={dismissible ? undefined : (e) => { e.preventDefault(); }}
            >
                <div className="flex flex-col items-center text-center">
                    <div className="mb-6">
                        {icon}
                    </div>

                    <DialogTitle className="text-xl font-semibold text-(--meeting-text-strong) mb-3 tracking-normal">
                        {t(titleKey)}
                    </DialogTitle>

                    <DialogDescription className="text-sm text-(--meeting-text-secondary) leading-relaxed max-w-[340px]">
                        {t(descriptionKey)}
                    </DialogDescription>
                </div>

                <div className="mt-8 flex flex-col w-full">
                    <MeetingButton
                        size="lg"
                        onClick={buttonAction}
                    >
                        {t(buttonKey)}
                    </MeetingButton>
                </div>

                {dismissible && (
                    <DialogClose className="absolute right-4 top-4 p-2 rounded-full hover:bg-(--meeting-hover) transition-colors focus:outline-none disabled:pointer-events-none outline-none text-(--meeting-text-secondary) hover:text-(--meeting-text-strong)">
                        <X className="h-5 w-5" />
                        <span className="sr-only">{t("actions.close", { ns: baseNamespace })}</span>
                    </DialogClose>
                )}
            </DialogContent>
        </Dialog>
    );
}

export type ConfirmationModalProps = {
    icon?: ReactNode;
    title: string;
    description: string;
    confirmButtonLabel: string;
    cancelButtonLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
    variant?: "default" | "destructive";
};

export function ConfirmationModal({
    icon,
    title,
    description,
    confirmButtonLabel,
    cancelButtonLabel,
    onConfirm,
    onCancel,
    variant = "default"
}: ConfirmationModalProps) {
    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) onCancel(); }}>
            <DialogContent
                overlayClassName="bg-(--meeting-modal-overlay-bg)"
                className={cn(
                    `relative max-w-[420px] gap-0 p-8
                     bg-(--meeting-surface) border-(--meeting-appbar-border) rounded-2xl
                     shadow-(--meeting-modal-shadow)`
                )}
                onEscapeKeyDown={(e) => { e.preventDefault(); }}
                onPointerDownOutside={(e) => { e.preventDefault(); }}
            >
                <div className="flex flex-col items-center text-center">
                    {icon && (
                        <div className="mb-6">
                            {icon}
                        </div>
                    )}

                    <DialogTitle className="text-xl font-semibold text-(--meeting-text-strong) mb-3 tracking-normal">
                        {title}
                    </DialogTitle>

                    <DialogDescription className="text-base text-(--meeting-text-secondary) leading-relaxed max-w-[340px]">
                        {description}
                    </DialogDescription>
                </div>

                <div className="mt-8 flex flex-col gap-3 w-full">
                    <MeetingButton
                        size="lg"
                        variant={variant === "destructive" ? "destructive" : "default"}
                        onClick={onConfirm}
                    >
                        {confirmButtonLabel}
                    </MeetingButton>
                    <MeetingButton
                        size="lg"
                        variant="ghost"
                        onClick={onCancel}
                    >
                        {cancelButtonLabel}
                    </MeetingButton>
                </div>
            </DialogContent>
        </Dialog>
    );
}