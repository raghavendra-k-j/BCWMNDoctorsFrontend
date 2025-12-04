import React from 'react';

export const VideoPlayerContainer = React.forwardRef<HTMLDivElement>((props, ref) => {
    return (<video-player-container ref={ref} {...props}>
    </video-player-container>);
});