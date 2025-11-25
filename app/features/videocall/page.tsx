// 1. REMOVE this top-level import
// import ZoomVideo from '@zoom/videosdk'; 

import { useEffect, useRef, useState } from 'react';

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

    return (
        <div>
            {zoomInitialized ? "Zoom Video SDK Initialized" : "Initializing Zoom Video SDK..."}
        </div>
    );
}