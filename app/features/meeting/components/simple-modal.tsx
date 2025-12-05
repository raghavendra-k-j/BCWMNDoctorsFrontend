"use client";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { MeetingButton } from "./button";
import type { ReactNode } from "react";
import { meetingNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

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
        <div className={cn("size-16 rounded-full flex items-center justify-center p-2", className)}>
            {icon}
        </div>
    );
}

export function SimpleModal({ icon, titleKey, descriptionKey, onClose, buttonKey, buttonAction, dismissible }: SimpleModalProps) {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen && onClose) onClose(); }}>
            <DialogContent
                className="w-full max-w-lg p-8 bg-surface rounded-2xl border border-default shadow-2xl"
                onEscapeKeyDown={dismissible ? undefined : (e) => { e.preventDefault(); }}
                onPointerDownOutside={dismissible ? undefined : (e) => { e.preventDefault(); }}
            >
                <DialogHeader className="text-center">
                    <div className="flex items-center justify-center gap-4 mb-4">
                        {icon}
                    </div>
                    <DialogTitle>{t(titleKey)}</DialogTitle>
                    <DialogDescription className="mt-2 text-base text-secondary mx-auto max-w-xl">
                        {t(descriptionKey)}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">
                    <div className="flex flex-col gap-3 w-full">
                        <MeetingButton size="lg" className="w-full py-3" onClick={buttonAction}>
                            {t(buttonKey)}
                        </MeetingButton>
                    </div>
                </DialogFooter>
                <DialogClose className="sr-only" />
            </DialogContent>
        </Dialog>
    );
}