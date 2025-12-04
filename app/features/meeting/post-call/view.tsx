import { useRef } from "react";
import { useMeetingStore } from "../context";
import { PostCallStore } from "./store";

export function PostCallView() {
    const meetingStore = useMeetingStore();
    const postCallStoreRef = useRef<PostCallStore | null>(null);
    if (!postCallStoreRef.current) {
        postCallStoreRef.current = new PostCallStore();
    }
    const postCallStore = postCallStoreRef.current;
    return (
        <div>
            
        </div>
    );
}