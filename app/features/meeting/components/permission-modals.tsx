"use client";

import { Camera, Mic } from "lucide-react";
import { SimpleModal, SimpleModalIcon } from "./simple-modal";


//#region CameraAndMicPermissionModal
export function CameraAndMicPermissionModal({ onClose, onClickAllow, onClickOpenBrowserSettings, isPermanentlyDenied }: {
    onClose: () => void,
    onClickAllow: () => void,
    onClickOpenBrowserSettings: () => void,
    isPermanentlyDenied: boolean;
}) {
    const icon = (
        <>
            <SimpleModalIcon
                icon={<Mic className="size-9" aria-hidden />}
                className="bg-primary-50 text-primary"
            />
            <SimpleModalIcon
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
        <SimpleModal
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
        <SimpleModalIcon
            icon={<Mic className="size-9" aria-hidden />}
            className="bg-primary-50 text-primary"
        />
    );
    return (
        <SimpleModal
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
        <SimpleModalIcon
            icon={<Camera className="size-9" aria-hidden />}
            className="bg-destructive-50 text-destructive"
        />
    );
    return (
        <SimpleModal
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