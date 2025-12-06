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
    const titleKey = isPermanentlyDenied ? "media_permission_modal_blocked_title" : "media_permission_modal_title";
    const descriptionKey = isPermanentlyDenied ? "media_permission_modal_blocked_description" : "media_permission_modal_description";
    const buttonKey = isPermanentlyDenied ? "media_permission_modal_btn_open_browser_settings" : "media_permission_modal_btn_allow";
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
        ? "media_permission_modal_mic_blocked_title"
        : "media_permission_modal_camera_blocked_title";

    const descriptionKey = isMic
        ? "media_permission_modal_mic_blocked_description"
        : "media_permission_modal_camera_blocked_description";

    return (
        <SimpleModal
            titleKey={titleKey}
            descriptionKey={descriptionKey}
            buttonKey="media_permission_modal_btn_open_browser_settings"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}