
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useActiveMeetingStore } from "./context";


export function ActiveMeetingView() {
    const store = useActiveMeetingStore();
    return (<Observer>
        {() => {
            if(store.optActiveMeeting == null) {
                return null;
            }
            const apptId = formatHashedId(store.activeMeeting.apptId);
            return (
                <div className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-md text-purple-700 border border-purple-100">
                    <Video className="w-3.5 h-3.5" />
                    <span>{apptId}</span>
                </div>
            );
        }}
    </Observer>);
}