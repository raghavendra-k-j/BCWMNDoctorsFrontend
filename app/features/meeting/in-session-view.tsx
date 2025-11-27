/// <reference path="./types.d.ts" />

import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { type Participant } from "@zoom/videosdk";
import { Mic, MicOff, PhoneOff, RefreshCcw, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "./context";
import "./styles.css";


export function InSessionView() {
    const store = useMeetingStore();
    return (
        <div className="relative flex flex-col h-full w-full bg-gray-900">
            <MainVideoGrid />
            <ControlBar />
        </div>
    );
}


function MainVideoGrid() {
    const store = useMeetingStore();
    return (
        <Observer>
            {() => {
                const participants = store.participants;
                return (
                    <div className="flex-1 flex items-center justify-center p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-7xl">
                            {participants.map((participant) => {
                                return (
                                    <ParticipantsVideoTile
                                        key={participant.userId}
                                        participant={participant}
                                    />
                                );
                            })}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}


function ParticipantsVideoTile({ participant }: { participant: Participant }) {
    const store = useMeetingStore();
    const isCurrentUser = store.currentParticipantId === participant.userId;
    return (
        <div className="relative w-full aspect-video bg-gray-800 rounded-lg overflow-hidden shadow-2xl">
            <video-player-container
                style={{
                    width: "100%",
                    height: "100%",
                    aspectRatio: "1",
                }}
                className="w-full h-full"
                id={store.participantVideoElementId(participant.userId)}
            />
            <Badge className="absolute bottom-3 left-3">{participant.bVideoOn ? "Video On" : "Video Off"}</Badge>
            <Badge className="absolute top-3 right-3">{participant.audio ? <Mic /> : <MicOff />}</Badge>
            {participant.isInFailover && (
                <Badge variant="destructive" className="absolute top-3 left-3">Connection Lost</Badge>
            )}
        </div>
    );
}




function ConnectionStateBanner() {
    const store = useMeetingStore();
    return (<Observer>
        {() => {
            if (store.connectionState === null) {
                return null;
            }
            return null;
        }}
    </Observer>);
}



function ControlBar() {
    const store = useMeetingStore();
    return (
        <div className="bg-surface shadow-sm px-4 py-3 flex items-center justify-center gap-4">
            {/* Audio */}
            <Observer>
                {() => {
                    let Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
                    if (store.isAudioMuted) {
                        Icon = MicOff;
                    }
                    else {
                        Icon = Mic;
                    }
                    return (<Button onClick={() => store.toggleMic()}>
                        <Icon className="size-5" />
                    </Button>);
                }}
            </Observer>

            {/* Video */}
            <Observer>
                {() => {
                    let Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
                    if (store.isVideoMuted) {
                        Icon = VideoOff;
                    }
                    else {
                        Icon = Video;
                    }
                    return (<Button onClick={() => store.toggleCamera()}>
                        <Icon className="size-5" />
                    </Button>);
                }}
            </Observer>

            {/* Refresh Participants */}
            <Button onClick={() => store.loadParticipants()}>
                <RefreshCcw className="size-5" />
            </Button>

            {/* Leave Meeting */}
            <Button variant="destructive" onClick={() => store.leaveMeeting()}>
                <PhoneOff className="size-5" />
            </Button>
        </div>
    );
}
