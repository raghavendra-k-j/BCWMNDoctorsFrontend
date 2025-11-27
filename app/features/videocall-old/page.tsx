// 1. REMOVE this top-level import
// import ZoomVideo from '@zoom/videosdk'; 

import { useEffect, useRef, useState } from 'react';
import PreSession from './PreSession';
import Session from './Session';
import { AdminContainer } from '../shared/components/admin-containers/admin-container';
import { AdminScrollableContainer } from '../shared/components/admin-containers/admin-scrollable-container';
import { VideoCallContext } from './context';
import { createVideoCallStore } from './store';

export function clientLoader() {
    return null;
}

export default function VideoCallPage() {
    const [zoomInitialized, setZoomInitialized] = useState(false);
    // Store the client in a ref since we are loading it dynamically
    const zoomClientRef = useRef<any>(null);

    useEffect(() => {
        async function initializeZoom() {
            try {
                // 2. ADD the dynamic import here
                // This ensures the code only loads in the browser
                const ZoomVideoModule = await import('@zoom/videosdk');
                const ZoomVideo = ZoomVideoModule.default;

                // Now you can safely create the client
                const client = ZoomVideo.createClient();
                zoomClientRef.current = client;

                // Initialize Zoom logic
                // await client.init('en-US', 'Global', { patchJsMedia: true });

                console.log("Zoom Client created successfully");
                setZoomInitialized(true);
            } catch (error) {
                console.error("Failed to load Zoom SDK", error);
            }
        }

        initializeZoom();

        return () => {
            // Cleanup logic here
            if (zoomClientRef.current) {
                // Destroy client if method exists in SDK
                // zoomClientRef.current.destroy();
            }
        };
    }, []);

    const storeRef = useRef(createVideoCallStore());
    const store = storeRef.current;
    return (
        <VideoCallContext.Provider value={store}>
            <AdminContainer className="p-4 min-h-screen flex flex-col">
                <AdminScrollableContainer>
                    <div className="mb-2">{zoomInitialized ? "Zoom Video SDK ready" : "Initializing Zoom Video SDK..."}</div>
                    <p className="text-sm text-gray-600 mb-2">The Video SDK requires a Video SDK JWT token to join a session — for testing, paste a token in Join Session.</p>
                    <PreSession onPreviewReady={() => {}} />
                    <Session clientRef={zoomClientRef} />
                </AdminScrollableContainer>
            </AdminContainer>
        </VideoCallContext.Provider>
    );
}