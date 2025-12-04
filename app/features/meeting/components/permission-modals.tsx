"use client";

import { meetingNamespace } from "@/i18n/namespaces";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { Camera, Mic } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "./button";

//#region PermissionModalIcon
type PermissionModalIconProps = {
    icon: ReactNode;
    className?: string;
};

function PermissionModalIcon({ icon, className }: PermissionModalIconProps) {
    return (
        <div className={cn("size-16 rounded-full flex items-center justify-center p-2", className)}>
            {icon}
        </div>
    );
}
//#endregion


//#region PermissionModalsContainer
type PermissionDialogProps = {
    icon: ReactNode;
    titleKey: string;
    descriptionKey: string;
    onClose: () => void;
    buttonKey: string;
    buttonAction: () => void;
    dismissible?: boolean;
}

function PermissionDialog({ icon, titleKey, descriptionKey, onClose, buttonKey, buttonAction, dismissible }: PermissionDialogProps) {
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
//#endregion



//#region CameraAndMicPermissionModal
export function CameraAndMicPermissionModal({ onClose, onClickAllow, onClickOpenBrowserSettings, isPermanentlyDenied }: {
    onClose: () => void,
    onClickAllow: () => void,
    onClickOpenBrowserSettings: () => void,
    isPermanentlyDenied: boolean;
}) {
    const icon = (
        <>
            <PermissionModalIcon
                icon={<Mic className="size-9" aria-hidden />}
                className="bg-primary-50 text-primary"
            />
            <PermissionModalIcon
                icon={<Camera className="size-9" aria-hidden />}
                className="bg-destructive-50 text-destructive"
            />
        </>
    );
    const titleKey = isPermanentlyDenied ? "media_permission_modal_blocked_title" : "media_permission_modal_title";
    const descriptionKey = isPermanentlyDenied ? "media_permission_modal_blocked_description" : "media_permission_modal_description";
    const buttonKey = isPermanentlyDenied ? "media_permission_modal_btn_open_browser_settings" : "media_permission_modal_btn_allow";
    const buttonAction = isPermanentlyDenied ? onClickOpenBrowserSettings : onClickAllow;
    return (
        <PermissionDialog
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={isPermanentlyDenied === true}
        />
    );
}
//#endregion


//#region MicPermissionDeniedModal
export function MicPermissionDeniedModal({ onClose, buttonAction }: { onClose: () => void, buttonAction: () => void }) {
    const icon = (
        <PermissionModalIcon
            icon={<Mic className="size-9" aria-hidden />}
            className="bg-primary-50 text-primary"
        />
    );
    return (
        <PermissionDialog
            titleKey="media_permission_modal_mic_blocked_title"
            descriptionKey="media_permission_modal_mic_blocked_description"
            buttonKey="media_permission_modal_btn_open_browser_settings"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}
//#endregion


//#region CameraPermissionDeniedModal
export function CameraPermissionDeniedModal({ onClose, buttonAction }: { onClose: () => void, buttonAction: () => void }) {
    const icon = (
        <PermissionModalIcon
            icon={<Camera className="size-9" aria-hidden />}
            className="bg-destructive-50 text-destructive"
        />
    );
    return (
        <PermissionDialog
            titleKey="media_permission_modal_camera_blocked_title"
            descriptionKey="media_permission_modal_camera_blocked_description"
            buttonKey="media_permission_modal_btn_open_browser_settings"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}
//#endregion