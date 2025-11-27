import { useEffect, useRef, useState } from 'react';
import { VideoCallContext } from './context';
import { createVideoCallStore } from './store';
import VideoCallLayout from './components/VideoCallLayout';
import JoinScreen from './components/JoinScreen';
import { observer } from 'mobx-react-lite';

export function clientLoader() {
    return null;
}

const VideoCallPageContent = observer(({ store, zoomClientRef }: { store: any, zoomClientRef: any }) => {

    const handleJoin = async (topic: string, token: string, name: string) => {
        if (!zoomClientRef.current) {
            console.error('Zoom client not initialized');
            return;
        }

        const client = zoomClientRef.current;
        store.setClient(client);

        try {
            await client.init('en-US', 'Global', { patchJsMedia: true });
            await client.join(topic, token, name);

            const stream = client.getMediaStream();
            store.setStream(stream);

            // Initial device setup
            try { await stream.startAudio(); store.setLocalAudioOn(true); } catch (e) { console.warn('Audio start failed', e); }
            try { await stream.startVideo(); store.setLocalVideoOn(true); } catch (e) { console.warn('Video start failed', e); }

            // Get initial participants
            const currentUser = client.getCurrentUserInfo();
            const users = client.getAllUser() || [];
            const remoteUsers = users
                .filter((u: any) => u.userId !== currentUser.userId)
                .map((u: any) => ({
                    userId: u.userId,
                    displayName: u.userName,
                    bVideoOn: u.bVideoOn,
                    bAudioOn: u.bAudioOn
                }));
            store.addParticipants(remoteUsers);
            store.setJoined(true);

            // Event Listeners
            client.on('user-added', (payload: any) => {
                const arr = payload.map((p: any) => ({ userId: p.userId, displayName: p.userName, bVideoOn: p.bVideoOn, bAudioOn: p.bAudioOn }));
                store.addParticipants(arr);
            });
            client.on('user-removed', (payload: any) => {
                const ids = payload.map((p: any) => p.userId);
                store.removeParticipantsByIds(ids);
            });
            client.on('peer-video-state-change', (payload: any) => {
                payload.forEach((p: any) => {
                    store.updateParticipant(p.userId, { bVideoOn: p.action === 'Start' });
                });
            });
            client.on('user-updated', (payload: any) => {
                payload.forEach((u: any) => {
                    store.updateParticipant(u.userId, { bAudioOn: u.bAudioOn, bVideoOn: u.bVideoOn, displayName: u.userName });
                });
            });

            // Chat & File Transfer
            const chatClient = client.getChatClient();
            store.setChatClient(chatClient);

            client.on('chat-on-message', (payload: any) => {
                const { id, sender, message, timestamp, file } = payload;
                const currentUser = client.getCurrentUserInfo();
                const isSelf = sender.userId === currentUser.userId;

                store.addMessage({
                    id: id || Date.now().toString(), // Fallback ID
                    sender: { userId: sender.userId, name: sender.name },
                    message,
                    timestamp: timestamp || Date.now(),
                    isSelf,
                    file: file ? {
                        name: file.name,
                        size: file.size,
                        fileUrl: file.fileUrl,
                        type: file.type
                    } : undefined
                });
            });

            client.on('chat-file-upload-progress', (payload: any) => {
                console.log('Upload progress', payload);
                // TODO: Add UI progress indicator if needed
            });

            client.on('chat-file-download-progress', (payload: any) => {
                console.log('Download progress', payload);
                // TODO: Add UI progress indicator if needed
            });

        } catch (error) {
            console.error('Failed to join session', error);
            alert('Failed to join session: ' + (error as Error).message);
        }
    };

    if (!store.joined) {
        return <JoinScreen onJoin={handleJoin} />;
    }

    return <VideoCallLayout />;
});

export default function VideoCallPage() {
    const [zoomLoaded, setZoomLoaded] = useState(false);
    const zoomClientRef = useRef<any>(null);
    const storeRef = useRef(createVideoCallStore());

    useEffect(() => {
        async function initZoom() {
            try {
                const ZoomVideoModule = await import('@zoom/videosdk');
                const ZoomVideo = ZoomVideoModule.default;
                const client = ZoomVideo.createClient();
                zoomClientRef.current = client;
                setZoomLoaded(true);
                console.log('Zoom SDK loaded');
            } catch (error) {
                console.error('Failed to load Zoom SDK', error);
            }
        }
        initZoom();

        return () => {
            if (zoomClientRef.current) {
                try {
                    // zoomClientRef.current.destroy(); // Optional cleanup
                } catch (e) { }
            }
        };
    }, []);

    if (!zoomLoaded) {
        return <div className="flex items-center justify-center h-screen bg-[#202124] text-white">Loading Video SDK...</div>;
    }

    return (
        <VideoCallContext.Provider value={storeRef.current}>
            <VideoCallPageContent store={storeRef.current} zoomClientRef={zoomClientRef} />
        </VideoCallContext.Provider>
    );
}
