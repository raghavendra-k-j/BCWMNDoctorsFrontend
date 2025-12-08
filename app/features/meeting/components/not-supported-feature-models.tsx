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
            titleKey="modals.screenShareNotSupported.title"
            descriptionKey="modals.screenShareNotSupported.description"
            buttonKey="modals.screenShareNotSupported.okBtn"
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
            titleKey="modals.miniPlayerNotSupported.title"
            descriptionKey="modals.miniPlayerNotSupported.description"
            buttonKey="modals.miniPlayerNotSupported.okBtn"
            icon={icon}
            onClose={onClose}
            buttonAction={buttonAction}
            dismissible={true}
        />
    );
}
//#endregion
