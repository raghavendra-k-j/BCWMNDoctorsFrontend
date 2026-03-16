"use client";

import { Camera, Mic } from "lucide-react";
import { MeetingModal, MeetingModalIcon } from "./modal";

export function CameraAndMicPermissionModal({
    onClose,
    onClickAllow,
    onClickOpenBrowserSettings,
    isPermanentlyDenied
}: {
    onClose: () => void,
    onClickAllow: () => void,
    onClickOpenBrowserSettings: () => void,
    isPermanentlyDenied: boolean;
}) {
    const icon = (
        <div className="flex flex-row gap-4">
            <MeetingModalIcon
                icon={<Mic className="size-8" aria-hidden />}
                variant="default"
            />
            <MeetingModalIcon
                icon={<Camera className="size-8" aria-hidden />}
                variant="error"
            />
        </div>
    );

    const titleKey = isPermanentlyDenied
        ? "modals.mediaPermission.blockedTitle"
        : "modals.mediaPermission.title";
    const descriptionKey = isPermanentlyDenied
        ? "modals.mediaPermission.blockedDescription"
        : "modals.mediaPermission.description";
    const buttonKey = isPermanentlyDenied
        ? "modals.mediaPermission.openSettingsBtn"
        : "modals.mediaPermission.allowBtn";
    const buttonAction = isPermanentlyDenied
        ? onClickOpenBrowserSettings
        : onClickAllow;

    return (
        <MeetingModal
            icon={icon}
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey={buttonKey}
            buttonAction={buttonAction}
            onClose={onClose}
            dismissible={true}
            instructionKey={isPermanentlyDenied ? "modals.mediaPermission.refreshInstruction" : undefined}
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
        <MeetingModalIcon
            icon={<Mic className="size-8" aria-hidden />}
            variant="default"
        />
    ) : (
        <MeetingModalIcon
            icon={<Camera className="size-8" aria-hidden />}
            variant="error"
        />
    );

    const titleKey = isMic
        ? "modals.micPermission.blockedTitle"
        : "modals.cameraPermission.blockedTitle";

    const descriptionKey = isMic
        ? "modals.micPermission.blockedDescription"
        : "modals.cameraPermission.blockedDescription";

    const instructionKey = isMic
        ? "modals.micPermission.refreshInstruction"
        : "modals.cameraPermission.refreshInstruction";

    return (
        <MeetingModal
            icon={icon}
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey="modals.mediaPermission.openSettingsBtn"
            buttonAction={buttonAction}
            onClose={onClose}
            dismissible={true}
            instructionKey={instructionKey}
        />
    );
}
