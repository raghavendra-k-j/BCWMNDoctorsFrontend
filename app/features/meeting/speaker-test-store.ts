import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { CALL_SOUND_FILES } from "./constants";
import type { DeviceStore } from "./device-store";

/**
 * SpeakerTestStore manages speaker testing functionality.
 * 
 * Responsibilities:
 * - Handles playing test audio
 * - Tracks testing state
 * - Routes audio to selected speaker
 */
export class SpeakerTestStore {

    deviceStore: DeviceStore;

    /** The audio element used for testing */
    private _testAudioElement: HTMLAudioElement | null = null;

    /** Whether a speaker test is currently in progress */
    isTestingSpeaker: boolean = false;

    constructor({ deviceStore }: { deviceStore: DeviceStore }) {
        this.deviceStore = deviceStore;

        makeObservable(this, {
            isTestingSpeaker: observable,
        });
    }

    //#region Speaker Testing
    /**
     * Stops any currently playing test audio.
     */
    private _stopTestAudio(): void {
        if (this._testAudioElement) {
            this._testAudioElement.pause();
            this._testAudioElement.currentTime = 0;
            this._testAudioElement = null;
        }
        runInAction(() => {
            this.isTestingSpeaker = false;
        });
    }

    /**
     * Starts or stops the speaker test.
     * If already testing, stops the test.
     * Otherwise, plays a test sound through the selected speaker.
     */
    async testSpeaker(): Promise<void> {
        if (this.isTestingSpeaker) {
            this._stopTestAudio();
            return;
        }

        const audio = new Audio(CALL_SOUND_FILES.SOUND_TEST);
        const selectedSpeakerId = this.deviceStore.selectedSpeakerId;
        
        if (selectedSpeakerId && (audio as any).setSinkId) {
            (audio as any).setSinkId(selectedSpeakerId).catch((err: any) => {
                logger.warn("Failed to set sinkId for test audio", err);
            });
        }

        this._testAudioElement = audio;

        audio.addEventListener('ended', () => {
            this._stopTestAudio();
        });

        try {
            await audio.play();
            runInAction(() => {
                this.isTestingSpeaker = true;
            });
        } catch (error) {
            logger.error("Error playing audio", error);
            this._stopTestAudio();
            throw error;
        }
    }

    /**
     * Stops the speaker test and cleans up resources.
     */
    stop(): void {
        this._stopTestAudio();
    }
    //#endregion
}
