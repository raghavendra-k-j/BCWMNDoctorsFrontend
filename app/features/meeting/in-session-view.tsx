/// <reference path="./types.d.ts" />

import { Avatar } from "@/ui/components/avatar";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import type { MeetingUser } from "./client/meeting-client";
import { MeetingControls } from "./components";
import { useMeetingStore } from "./context";
import { logger } from "@/core/utils/logger";

export function InSessionView() {
    return (
        <div className="flex flex-col h-full w-full bg-meeting-main overflow-hidden">
            <MainContainer />
            <MeetingControls />
        </div>
    );
}

function MainContainer() {
    return (
        <div className="flex-1 min-h-0 w-full flex gap-4 px-4 pt-4 meeting-main-container">
            <MeetingStreamArea />
        </div>
    );
}

function MeetingStreamArea() {
    const store = useMeetingStore();
    const { screenShareStore } = store;

    return (
        <div className="flex flex-col gap-4">
            <Observer>
                {() => {
                    const meetingUsers = store.meetingUsers;
                    return (
                        <div className="grid grid-cols-12 gap-6">
                            {meetingUsers.map(user => (
                                <MeetingUserVideo key={user.id} user={user} />
                            ))}
                        </div>
                    );
                }}
            </Observer>

            <div className="screen-share-container relative w-full h-full min-h-[300px]">
                <Observer>
                    {() => {
                        if (screenShareStore.isScreenSharing) {
                            const useVideo = store.meetingClient.isScreenSharingWithVideoElement();
                            return (
                                <DomElementRenderer
                                    element={useVideo ? screenShareStore.localVideoElement : screenShareStore.localCanvasElement}
                                    className="w-full h-full object-contain"
                                />
                            );
                        }
                        if (screenShareStore.activeShareUserId) {
                            return (
                                <DomElementRenderer
                                    element={screenShareStore.remoteContainerElement}
                                    className="w-full h-full object-contain"
                                />
                            );
                        }
                        return null;
                    }}
                </Observer>
            </div>
        </div>
    );
}


function MeetingUserVideo({ user }: { user: MeetingUser }) {
    const store = useMeetingStore();
    const containerRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!user.isVideoOn || !containerRef.current) {
            return;
        }
        const meetingClient = store.meetingClient;
        let attachedVideoElement: HTMLElement | null = null;
        const renderVideo = async () => {
            try {
                attachedVideoElement = await meetingClient.attachVideo(user.id, 2);
                if (containerRef.current) {
                    containerRef.current.appendChild(attachedVideoElement);
                }
            }
            catch (error) {
                logger.error(`Failed to attach video for user ${user.id}`, error);
            }
        };
        renderVideo();
        return () => {
            if (attachedVideoElement) {
                attachedVideoElement.remove();
            }
            meetingClient.detachVideo(user.id).catch((err) => {
                logger.warn(`Failed to detach video for user ${user.id}`, err);
            });
        };
    }, [user.id, user.isVideoOn, store.meetingClient]);

    return (
        <div className="bg-surface size-64 shadow-sm border border-default rounded-lg overflow-hidden relative">
            <Observer>
                {() => {
                    if (user.isVideoOn) {
                        return (
                            <video-player-container
                                ref={containerRef}
                                style={{ width: '100%', height: '100%', display: 'block' }}
                            />
                        );
                    } else {
                        return (
                            <div className="w-full h-full flex items-center justify-center bg-meeting-tile">
                                <Avatar
                                    id={user.id.toString()}
                                    name={user.name}
                                    className="w-20 h-20 text-xl"
                                />
                            </div>
                        );
                    }
                }}
            </Observer>
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-xs">
                {user.name} {store.sessionStore.currentMeetingUserId === user.id && "(You)"}
            </div>
        </div>
    );
}





interface DomElementRendererProps {
    element: HTMLElement;
    className?: string;
    id?: string;
}

export function DomElementRenderer({ element, className, id }: DomElementRendererProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !element) return;
        container.appendChild(element);
        return () => {
            if (container.contains(element)) {
                container.removeChild(element);
            }
        };
    }, [element]);
    return <div ref={containerRef} className={className} id={id} />;
};

