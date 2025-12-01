import React from 'react';
import { useVideoCallStore } from '../context';
import { observer } from 'mobx-react-lite';
import {
    Mic, MicOff, Video, VideoOff, PhoneOff,
    Users, MessageSquare, MonitorUp, MoreVertical,
    Settings, PictureInPicture2
} from 'lucide-react';
import { Button } from '@/ui/components/button/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/ui/components/tooltip/tooltip';

const ControlButton = ({
    onClick,
    isActive,
    activeIcon: ActiveIcon,
    inactiveIcon: InactiveIcon,
    label,
    variant = 'default',
    danger = false
}: any) => {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        onClick={onClick}
                        className={`
                            p-3 rounded-full transition-all duration-200 flex items-center justify-center
                            ${danger
                                ? 'bg-red-600 hover:bg-red-700 text-white w-12 h-8 px-8'
                                : isActive
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                                    : 'bg-red-500 hover:bg-red-600 text-white'
                            }
                            ${!danger && !isActive ? 'bg-red-500' : ''}
                            ${!danger && isActive ? 'bg-[#3c4043]' : ''}
                        `}
                        style={{ width: danger ? 'auto' : '40px', height: '40px' }}
                    >
                        {isActive ? <ActiveIcon size={20} /> : <InactiveIcon size={20} />}
                    </button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{label}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

const ControlBar = observer(() => {
    const store = useVideoCallStore();

    const toggleAudio = async () => {
        if (!store.stream) return;
        try {
            if (store.localAudioOn) {
                await store.stream.stopAudio();
                store.setLocalAudioOn(false);
            } else {
                await store.stream.startAudio();
                store.setLocalAudioOn(true);
            }
        } catch (e) {
            console.error('Error toggling audio', e);
        }
    };

    const toggleVideo = async () => {
        if (!store.stream) return;
        try {
            if (store.localVideoOn) {
                await store.stream.stopVideo();
                store.setLocalVideoOn(false);
            } else {
                await store.stream.startVideo();
                store.setLocalVideoOn(true);
            }
        } catch (e) {
            console.error('Error toggling video', e);
        }
    };

    const leaveCall = async () => {
        if (store.client) {
            try { await store.client.leave(true); } catch (e) { }
        }
        store.reset();
    };

    return (
        <div className="h-20 bg-[#202124] flex items-center justify-between px-4 fixed bottom-0 left-0 right-0 z-50 text-white">
            {/* Left: Time / Code */}
            <div className="hidden md:flex items-center gap-4 min-w-[200px]">
                <span className="text-sm font-medium">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-sm text-gray-400">|</span>
                <span className="text-sm font-medium text-gray-300">meet-code-abc</span>
            </div>

            {/* Center: Controls */}
            <div className="flex items-center gap-3">
                <ControlButton
                    onClick={toggleAudio}
                    isActive={store.localAudioOn}
                    activeIcon={Mic}
                    inactiveIcon={MicOff}
                    label={store.localAudioOn ? "Turn off microphone" : "Turn on microphone"}
                />
                <ControlButton
                    onClick={toggleVideo}
                    isActive={store.localVideoOn}
                    activeIcon={Video}
                    inactiveIcon={VideoOff}
                    label={store.localVideoOn ? "Turn off camera" : "Turn on camera"}
                />

                {/* Placeholder for Screen Share */}
                <button className="p-3 rounded-full bg-[#3c4043] hover:bg-gray-600 text-white transition-colors">
                    <MonitorUp size={20} />
                </button>

                {/* Picture in Picture */}
                <button
                    onClick={async () => {
                        try {
                            if (document.pictureInPictureElement) {
                                await document.exitPictureInPicture();
                            } else {
                                const videos = Array.from(document.querySelectorAll('video'));
                                // Try to find a playing video, or default to the first one
                                const video = videos.find(v => !v.paused && !v.ended) || videos[0];
                                if (video) {
                                    await video.requestPictureInPicture();
                                }
                            }
                        } catch (e) {
                            console.error('PiP failed', e);
                        }
                    }}
                    className="p-3 rounded-full bg-[#3c4043] hover:bg-gray-600 text-white transition-colors"
                    title="Picture-in-Picture"
                >
                    <PictureInPicture2 size={20} />
                </button>

                {/* Placeholder for More Options */}
                <button className="p-3 rounded-full bg-[#3c4043] hover:bg-gray-600 text-white transition-colors">
                    <MoreVertical size={20} />
                </button>

                <button
                    onClick={leaveCall}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full flex items-center gap-2 transition-colors ml-2"
                >
                    <PhoneOff size={20} />
                </button>
            </div>

            {/* Right: Side Panel Toggles */}
            <div className="hidden md:flex items-center gap-3 min-w-[200px] justify-end">
                <button
                    onClick={() => store.setSidePanelTab('people')}
                    className={`p-2 rounded-full transition-colors ${store.isSidePanelOpen && store.activeSidePanelTab === 'people' ? 'text-blue-300 bg-[#3c4043]' : 'text-white hover:bg-[#3c4043]'}`}
                >
                    <Users size={20} />
                </button>
                <button
                    onClick={() => store.setSidePanelTab('chat')}
                    className={`p-2 rounded-full transition-colors ${store.isSidePanelOpen && store.activeSidePanelTab === 'chat' ? 'text-blue-300 bg-[#3c4043]' : 'text-white hover:bg-[#3c4043]'}`}
                >
                    <MessageSquare size={20} />
                </button>
            </div>
        </div>
    );
});

export default ControlBar;
