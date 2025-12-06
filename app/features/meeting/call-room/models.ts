export enum OpenedCallPanel {
    PARTICIPANTS, SETTINGS, CHAT, INFO, NONE
}

export enum SpotlightMode {
    NONE,
    SCREEN_SHARE,
    PINNED_USER,
}

export type SpotlightContent = {
    mode: SpotlightMode;
    userId: number | null;
};

export enum ScreenShareState {
    IDLE = 'idle',
    SHARING = 'sharing',
    VIEWING = 'viewing',
}

/* 

*/
export type TimerState = 'expired' | 'warning' | 'normal';