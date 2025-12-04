import React from 'react';

interface VideoPlayerContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    children?: React.ReactNode;
}

export const VideoPlayerContainer = React.forwardRef<HTMLDivElement, VideoPlayerContainerProps>(
    function VideoPlayerContainer({ children, ...props }, ref) {
        return (
            <video-player-container ref={ref} {...props}>
                {children}
            </video-player-container>
        );
    }
);