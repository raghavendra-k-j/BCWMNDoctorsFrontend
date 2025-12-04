import { MeetingAction } from "../../components/action-button";
import { Pin, PinOff } from "lucide-react";

//#region Pin Button Component
export function PinButton({ isPinned, onClick }: { isPinned: boolean; onClick: () => void }) {
    return (
        <MeetingAction
            size="sm"
            variant={isPinned ? "default-active" : "default"}
            label={isPinned ? "Unpin" : "Pin"}
            icon={isPinned ? PinOff : Pin}
            onClick={onClick}
        />
    );
}
//#endregion
