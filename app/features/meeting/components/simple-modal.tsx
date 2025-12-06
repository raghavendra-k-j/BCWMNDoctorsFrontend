"use client";

import { meetingNamespace } from "@/i18n/namespaces";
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
    const { t } = useTranslation([meetingNamespace]);

    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen && onClose) onClose(); }}>
            <DialogContent
                overlayClassName="bg-black/60"
                className={cn(
                    `relative max-w-[420px] gap-0 p-8
                     bg-[#1e1f20] border-white/10 rounded-2xl
                     shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8),0_10px_20px_-10px_rgba(0,0,0,0.6)]`
                )}
                onEscapeKeyDown={dismissible ? undefined : (e) => { e.preventDefault(); }}
                onPointerDownOutside={dismissible ? undefined : (e) => { e.preventDefault(); }}
            >
                <div className="flex flex-col items-center text-center">
                    <div className="mb-6">
                        {icon}
                    </div>

                    <DialogTitle className="text-xl font-semibold text-white mb-3 tracking-normal">
                        {t(titleKey)}
                    </DialogTitle>

                    <DialogDescription className="text-sm text-gray-400 leading-relaxed max-w-[340px]">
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

                {/* Close 'X' button if dismissible */}
                {dismissible && (
                    <DialogClose className="absolute right-4 top-4 p-2 rounded-full hover:bg-white/10 transition-colors focus:outline-none disabled:pointer-events-none outline-none text-white/70 hover:text-white">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </DialogClose>
                )}
            </DialogContent>
        </Dialog>
    );
}