"use client";

import { meetingNamespace } from "@/i18n/namespaces";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { Camera, Mic } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "./button";

type PermissionDialogProps = {
    titleKey: string;
    descriptionKey: string;
    buttonKey: string;
    icon?: ReactNode;
    onClose: () => void;
    onClickAllow: () => void;
    isPermanentlyDenied?: boolean;
}

function PermissionDialog({ titleKey, descriptionKey, buttonKey, icon, onClose, onClickAllow, isPermanentlyDenied }: PermissionDialogProps) {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen && onClose && !isPermanentlyDenied) onClose(); }}>
            <DialogContent
                className="w-full max-w-lg p-8 bg-surface rounded-2xl border border-default shadow-2xl"
                // onEscapeKeyDown={(e) => { e.preventDefault(); }}
                // onPointerDownOutside={(e) => { e.preventDefault(); }}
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
                        <MeetingButton size="lg" className="w-full py-3" onClick={onClickAllow}>
                            {t(buttonKey)}
                        </MeetingButton>
                    </div>
                </DialogFooter>
                <DialogClose className="sr-only" />
            </DialogContent>
        </Dialog>
    );
}

export function CameraAndMicPermissionModal({ onClose, onClickAllow, isPermanentlyDenied }: { onClose: () => void, onClickAllow: () => void, isPermanentlyDenied?: boolean }) {
    const icons = (
        <>
            <div className="size-16 rounded-full bg-primary-50 text-primary flex items-center justify-center p-2">
                <Mic className="size-9" aria-hidden />
            </div>
            <div className="size-16 rounded-full bg-destructive-50 text-destructive flex items-center justify-center p-2">
                <Camera className="size-9" aria-hidden />
            </div>
        </>
    );
    const titleKey = isPermanentlyDenied ? "media_permission_modal_blocked_title" : "media_permission_modal_title";
    const descriptionKey = isPermanentlyDenied ? "media_permission_modal_blocked_description" : "media_permission_modal_description";
    const buttonKey = isPermanentlyDenied ? "media_permission_modal_btn_open_browser_settings" : "media_permission_modal_btn_allow";
    return (
        <PermissionDialog
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            icon={icons}
            onClose={onClose}
            onClickAllow={onClickAllow}
            isPermanentlyDenied={isPermanentlyDenied}
        />
    );
}

export function MicPermissionModal({ onClose, onClickAllow, isPermanentlyDenied }: { onClose: () => void, onClickAllow: () => void, isPermanentlyDenied?: boolean }) {
    const icon = (
        <div className="size-16 rounded-full bg-primary-50 text-primary flex items-center justify-center p-2">
            <Mic className="size-9" aria-hidden />
        </div>
    );
    const titleKey = isPermanentlyDenied ? "media_permission_modal_mic_blocked_title" : "media_permission_modal_mic_title";
    const descriptionKey = isPermanentlyDenied ? "media_permission_modal_mic_blocked_description" : "media_permission_modal_mic_description";
    const buttonKey = isPermanentlyDenied ? "media_permission_modal_btn_open_browser_settings" : "media_permission_modal_btn_allow_mic";
    return (
        <PermissionDialog
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            icon={icon}
            onClose={onClose}
            onClickAllow={onClickAllow}
            isPermanentlyDenied={isPermanentlyDenied}
        />
    );
}

export function CameraPermissionModal({ onClose, onClickAllow, isPermanentlyDenied }: { onClose: () => void, onClickAllow: () => void, isPermanentlyDenied?: boolean }) {
    const icon = (
        <div className="size-16 rounded-full bg-destructive-50 text-destructive flex items-center justify-center p-2">
            <Camera className="size-9" aria-hidden />
        </div>
    );
    const titleKey = isPermanentlyDenied ? "media_permission_modal_camera_blocked_title" : "media_permission_modal_camera_title";
    const descriptionKey = isPermanentlyDenied ? "media_permission_modal_camera_blocked_description" : "media_permission_modal_camera_description";
    const buttonKey = isPermanentlyDenied ? "media_permission_modal_btn_open_browser_settings" : "media_permission_modal_btn_allow_camera";
    return (
        <PermissionDialog
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            icon={icon}
            onClose={onClose}
            onClickAllow={onClickAllow}
            isPermanentlyDenied={isPermanentlyDenied}
        />
    );
}