import { meetingNamespace } from "@/i18n/namespaces";
import { Pin, PinOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MeetingAction } from "../../components/action-button";

//#region Pin Button Component
export function PinButton({ isPinned, onClick }: { isPinned: boolean; onClick: () => void }) {
    const { t } = useTranslation([meetingNamespace]);

    return (
        <MeetingAction
            size="sm"
            variant={isPinned ? "default-active" : "default"}
            label={isPinned ? t("participants.actions.unpin") : t("participants.actions.pin")}
            icon={isPinned ? PinOff : Pin}
            onClick={onClick}
        />
    );
}
//#endregion
