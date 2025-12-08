"use client";

import { Camera, Mic } from "lucide-react";
import { SimpleModal, SimpleModalIcon } from "./simple-modal";

export function CameraAndMicPermissionModal({ onClose, onClickAllow, onClickOpenBrowserSettings, isPermanentlyDenied }: {
    onClose: () => void,
    onClickAllow: () => void,
    onClickOpenBrowserSettings: () => void,
    isPermanentlyDenied: boolean;
}) {
    const icon = (
        <div className="flex flex-row gap-4">
            <SimpleModalIcon
                icon={<Mic className="size-8" aria-hidden />}
                className="bg-primary/10 text-primary border border-primary/20"
            />
            <SimpleModalIcon
                icon={<Camera className="size-8" aria-hidden />}
                className="bg-destructive/10 text-destructive border border-destructive/20"
            />
        </div>
    );
    const titleKey = isPermanentlyDenied ? "modals.mediaPermission.blockedTitle" : "modals.mediaPermission.title";
    const descriptionKey = isPermanentlyDenied ? "modals.mediaPermission.blockedDescription" : "modals.mediaPermission.description";
    const buttonKey = isPermanentlyDenied ? "modals.mediaPermission.openSettingsBtn" : "modals.mediaPermission.allowBtn";
    const buttonAction = isPermanentlyDenied ? onClickOpenBrowserSettings : onClickAllow;
    return (
        <SimpleModal
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}


export function SingleMediaPermissionDeniedModal({
    type,
    onClose,
    buttonAction
}: {
    type: 'camera' | 'microphone',
    onClose: () => void,
    buttonAction: () => void
}) {
    const isMic = type === 'microphone';

    const icon = isMic ? (
        <SimpleModalIcon
            icon={<Mic className="size-8" aria-hidden />}
            className="bg-primary/10 text-primary border border-primary/20"
        />
    ) : (
        <SimpleModalIcon
            icon={<Camera className="size-8" aria-hidden />}
            className="bg-destructive/10 text-destructive border border-destructive/20"
        />
    );

    const titleKey = isMic
        ? "modals.micPermission.blockedTitle"
        : "modals.cameraPermission.blockedTitle";

    const descriptionKey = isMic
        ? "modals.micPermission.blockedDescription"
        : "modals.cameraPermission.blockedDescription";

    return (
        <SimpleModal
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey="modals.mediaPermission.openSettingsBtn"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}