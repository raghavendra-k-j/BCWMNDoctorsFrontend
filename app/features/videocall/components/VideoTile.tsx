import React, { useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import type { Participant } from '../store';

type Props = {
    participant: Participant;
    stream: any; // Zoom media stream
    className?: string;
    isLocal?: boolean;
};

export default function VideoTile({ participant, stream, className, isLocal }: Props) {
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const videoElementRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        let mounted = true;
        async function init() {
            if (!stream || !wrapRef.current) return;
            try {
                // 3 is the video quality (HD)
                const el = await stream.attachVideo(participant.userId, 3);

                if (!mounted) return;

                // Style the attached video element to fill the container
                if (el) {
                    el.style.width = '100%';
                    el.style.height = '100%';
                    el.style.objectFit = 'cover';
                    videoElementRef.current = el as HTMLElement;
                    wrapRef.current.appendChild(el as HTMLElement);
                }
            } catch (e) {
                console.warn('attachVideo failed for', participant.userId, e);
            }
        }

        // Only attach if video is on or it's local (local preview might be handled differently but usually same flow)
        // Actually Zoom SDK handles black frame if video is off, but we might want to show avatar instead.
        // For now, let's always attach and overlay avatar if bVideoOn is false.
        init();

        return () => {
            mounted = false;
            try {
                if (videoElementRef.current && wrapRef.current) {
                    wrapRef.current.removeChild(videoElementRef.current);
                }
            } catch (e) { }
            try {
                stream?.detachVideo(participant.userId);
            } catch (e) {
                // ignore
            }
        };
    }, [stream, participant.userId]);

    return (
        <div className={`relative bg-[#202124] rounded-xl overflow-hidden shadow-lg group ${className ?? ''}`}>
            {/* Video Container */}
            <div ref={wrapRef} className="w-full h-full flex items-center justify-center bg-[#202124]" />

            {/* Avatar Fallback (visible if video is off) */}
            {!participant.bVideoOn && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#3c4043] z-10">
                    <div className="w-20 h-20 rounded-full bg-purple-600 flex items-center justify-center text-white text-3xl font-medium">
                        {participant.displayName?.charAt(0).toUpperCase() || '?'}
                    </div>
                </div>
            )}

            {/* Name Overlay */}
            <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 max-w-[80%]">
                <div className="bg-black/60 backdrop-blur-sm text-white text-sm font-medium px-3 py-1 rounded-md truncate flex items-center gap-2">
                    <span className="truncate">{isLocal ? `You (${participant.displayName})` : participant.displayName}</span>
                </div>
            </div>

            {/* Audio Status (Top Right) */}
            <div className="absolute top-3 right-3 z-20">
                {!participant.bAudioOn && (
                    <div className="bg-black/60 backdrop-blur-sm p-1.5 rounded-full text-white">
                        <MicOff size={16} className="text-red-500" />
                    </div>
                )}
                {participant.bAudioOn && (
                    <div className="bg-black/60 backdrop-blur-sm p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Mic size={16} />
                    </div>
                )}
            </div>

            {/* Active Speaker Border (Optional - can be added via logic later) */}
            {/* <div className="absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none" /> */}
        </div>
    );
}
