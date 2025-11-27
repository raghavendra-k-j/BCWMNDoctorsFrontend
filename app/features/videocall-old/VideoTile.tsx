import React, { useEffect, useRef } from 'react';

type Props = {
  userId: string;
  displayName?: string;
  stream: any; // Zoom media stream
  className?: string;
};

export default function VideoTile({ userId, displayName, stream, className }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let mounted = true;
    async function init() {
      if (!stream || !wrapRef.current) return;
      try {
        const el = await stream.attachVideo(userId, 3);
        // el is a DOM element that renders video
        if (!mounted) return;
        videoElementRef.current = el as HTMLElement;
        wrapRef.current.appendChild(el as HTMLElement);
      } catch (e) {
        console.warn('attachVideo failed for', userId, e);
      }
    }
    init();

    return () => {
      mounted = false;
      try {
        if (videoElementRef.current && wrapRef.current) {
          wrapRef.current.removeChild(videoElementRef.current);
        }
      } catch (e) {}
      try {
        stream?.detachVideo(userId);
      } catch (e) {
        // ignore
      }
    };
  }, [stream, userId]);

  return (
    <div className={`bg-gray-900 text-white rounded overflow-hidden ${className ?? ''}`}>
      <div ref={wrapRef} className="min-h-[140px] flex items-center justify-center bg-black" />
      <div className="p-1 text-xs bg-black/70" style={{ fontSize: 12 }}>{displayName ?? userId}</div>
    </div>
  );
}
