import { useRef } from "react";
import { useMeetingStore } from "../context";
import { CallRoomStore } from "./store";

export function CallRoomView() {
    const meetingStore = useMeetingStore();
    const callRoomStoreRef = useRef<CallRoomStore | null>(null);
    if (!callRoomStoreRef.current) {
        callRoomStoreRef.current = new CallRoomStore();
    }
    const callRoomStore = callRoomStoreRef.current;
    return (
        <div>
            Call Room View
        </div>
    );
}