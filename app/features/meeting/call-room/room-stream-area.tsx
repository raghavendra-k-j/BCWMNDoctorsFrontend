import { Observer } from "mobx-react-lite";
import { CallRoomStore, useCallRoomStore } from "./store";
import type { MeetingParticipant } from "../core/modals";
import { VideoPlayerContainer } from "../components/video-player-container";
import { useCallback, useEffect, useRef } from "react";
import { type VideoPlayer, VideoQuality } from "@zoom/videosdk";

export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();
    return (<Observer>
        {() => {
            const participants = callRoomStore.participants;
            return (<GridLayout participants={participants} />);
        }}
    </Observer>);
}


function GridLayout({ participants }: { participants: MeetingParticipant[] }) {
    const callRoomStore = useCallRoomStore();
    return (<div className="flex flex-1 h-full">
        {participants.map(participant => (
            <ParticipantVideoTile
                callRoomStore={callRoomStore}
                key={participant.id}
                participant={participant}
            />
        ))}
    </div>);
}



function ParticipantVideoTile({ callRoomStore, participant }: { callRoomStore: CallRoomStore, participant: MeetingParticipant }) {
    const videoPlayerRef = useRef<HTMLDivElement>(null);
    const attachVideo = useCallback(async (userId: number) => {
        if (!videoPlayerRef.current) {
            return;
        }
        const streamResult = await callRoomStore.meetingClient.attachVideo(participant.id, VideoQuality.Video_90P);
        if (streamResult instanceof HTMLElement) {
            videoPlayerRef.current.appendChild(streamResult);
        }
    }, [participant, videoPlayerRef.current]);

    useEffect(() => {
        attachVideo(participant.id);
    }, [participant, videoPlayerRef.current]);

    return (<div className="bg-surface size-64">
        <VideoPlayerContainer ref={videoPlayerRef} />
    </div>);
}