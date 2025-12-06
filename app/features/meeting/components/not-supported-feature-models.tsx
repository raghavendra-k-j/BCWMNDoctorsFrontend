"use client";

import { Minimize2, MonitorOff } from "lucide-react";
import { SimpleModal, SimpleModalIcon } from "./simple-modal";


//#region ScreenShareNotSupportedModal
export function ScreenShareNotSupportedModal({ onClose, buttonAction }: { onClose: () => void, buttonAction: () => void }) {
    const icon = (
        <SimpleModalIcon
            icon={<MonitorOff className="size-8" aria-hidden />}
            className="bg-primary/10 text-primary border border-primary/20"
        />
    );
    return (
        <SimpleModal
            titleKey="meeting_control_screen_share_not_supported_title"
            descriptionKey="meeting_control_screen_share_not_supported_description"
            buttonKey="meeting_control_screen_share_not_supported_btn_ok"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}
//#endregion


//#region MiniPlayerNotSupportedModal
export function MiniPlayerNotSupportedModal({ onClose, buttonAction }: { onClose: () => void, buttonAction: () => void }) {
    const icon = (
        <SimpleModalIcon
            icon={<Minimize2 className="size-8" aria-hidden />}
            className="bg-primary/10 text-primary border border-primary/20"
        />
    );
    return (
        <SimpleModal
            titleKey="meeting_control_mini_player_not_supported_title"
            descriptionKey="meeting_control_mini_player_not_supported_description"
            buttonKey="meeting_control_mini_player_not_supported_btn_ok"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}
//#endregion
