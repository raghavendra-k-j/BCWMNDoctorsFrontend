import React from 'react';
import { useVideoCallStore } from '../context';
import { observer } from 'mobx-react-lite';
import VideoGrid from './VideoGrid';
import ControlBar from './ControlBar';
import SidePanel from './SidePanel';

const VideoCallLayout = observer(() => {
    const store = useVideoCallStore();

    return (
        <div className="flex flex-col h-screen bg-[#202124] overflow-hidden relative">
            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Video Grid Area */}
                <div className={`
                    flex-1 flex flex-col transition-all duration-300
                    ${store.isSidePanelOpen ? 'mr-80' : 'mr-0'}
                `}>
                    <VideoGrid
                        stream={store.stream}
                        participants={store.participants}
                        selfUserId={store.client?.getCurrentUserInfo()?.userId}
                        localVideoOn={store.localVideoOn}
                        localAudioOn={store.localAudioOn}
                    />
                </div>

                {/* Side Panel (Absolute positioned but reserves space via margin on grid) */}
                <SidePanel />
            </div>

            {/* Bottom Control Bar */}
            <ControlBar />
        </div>
    );
});

export default VideoCallLayout;
