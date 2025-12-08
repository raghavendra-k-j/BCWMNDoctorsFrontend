import React from 'react';

interface VideoPlayerContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    children?: React.ReactNode;
    className?: string;
}

export const VideoPlayerContainer = React.forwardRef<HTMLDivElement, VideoPlayerContainerProps>(
    function VideoPlayerContainer({ children, className, ...props }, ref) {
        return (
            <video-player-container ref={ref} className={className} {...props}>
                {children}
            </video-player-container>
        );
    }
);