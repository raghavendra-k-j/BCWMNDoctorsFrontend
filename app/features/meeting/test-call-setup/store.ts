import { makeAutoObservable, runInAction } from "mobx";
import { InternetSpeedTester } from 'internet-speed-tester';
import { CALL_SOUND_FILES } from "../constants";
import { TestCallStep, TestStatus } from "./models";
import { ActivePermissionModal } from "../models";
import {
    getCameraPermissionState,
    getMicrophonePermissionState,
    requestCameraMicrophonePermission,
    requestCameraPermission,
    requestMicrophonePermission
} from "../core/permission-utils";

export class TestCallSetupStore {
    // Steps Status
    permissionStatus: TestStatus = TestStatus.IDLE;
    speedTestStatus: TestStatus = TestStatus.IDLE;
    speakerTestStatus: TestStatus = TestStatus.IDLE;

    // Permissions Data
    cameraPermission: PermissionState = 'prompt';
    micPermission: PermissionState = 'prompt';
    activePermissionModal: ActivePermissionModal | null = null;

    // Speed Test Data
    downloadSpeed: number = 0;
    uploadSpeed: number = 0;
    progress: number = 0;
    speedTestType: 'download' | 'upload' | 'idle' = 'idle';

    // Speaker Test Data
    isPlayingSound: boolean = false;
    private audio: HTMLAudioElement | null = null;

    private speedTester: InternetSpeedTester;

    constructor() {
        makeAutoObservable(this);
        this.speedTester = new InternetSpeedTester({
            downloadUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Brandenburger_Tor_abends.jpg',
            uploadUrl: 'https://httpbin.org/post'
        });
        this.initPermissions();
    }

    reset() {
        this.permissionStatus = TestStatus.IDLE;
        this.speedTestStatus = TestStatus.IDLE;
        this.speakerTestStatus = TestStatus.IDLE;
        this.downloadSpeed = 0;
        this.uploadSpeed = 0;
        this.progress = 0;
        this.speedTestType = 'idle';
        this.activePermissionModal = null;
        this.stopSpeakerTest();
        this.initPermissions();
    }

    // #region Auto Start
    async startAutoTest() {
        // 1. Check/Request Permissions
        if (this.permissionStatus === TestStatus.IDLE) {
            await this.checkPermissions();
        }

        // 2. Start Speed Test (if permissions didn't fail/block everything? Speed test is independent usually)
        if (this.speedTestStatus === TestStatus.IDLE) {
            this.runSpeedTest();
        }
    }
    // #endregion

    // #region Permissions
    async initPermissions() {
        const [camera, mic] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        runInAction(() => {
            this.cameraPermission = camera;
            this.micPermission = mic;
        });
    }

    async checkPermissions() {
        this.permissionStatus = TestStatus.RUNNING;

        // If already denied, show modal immediately
        if (this.cameraPermission === 'denied' || this.micPermission === 'denied') {
            this.permissionStatus = TestStatus.FAILURE;
            this.showDeniedModal();
            return;
        }

        try {
            const { camera, microphone } = await requestCameraMicrophonePermission();

            runInAction(() => {
                this.cameraPermission = camera;
                this.micPermission = microphone;

                if (camera === 'granted' && microphone === 'granted') {
                    this.permissionStatus = TestStatus.SUCCESS;
                } else {
                    this.permissionStatus = TestStatus.FAILURE;
                    this.showDeniedModal();
                }
            });
        } catch (error) {
            runInAction(() => {
                this.permissionStatus = TestStatus.FAILURE;
            });
        }
    }

    showDeniedModal() {
        if (this.cameraPermission === 'denied' && this.micPermission === 'denied') {
            this.activePermissionModal = ActivePermissionModal.CAMERA_MICROPHONE;
        } else if (this.cameraPermission === 'denied') {
            this.activePermissionModal = ActivePermissionModal.CAMERA_DENIED;
        } else if (this.micPermission === 'denied') {
            this.activePermissionModal = ActivePermissionModal.MICROPHONE_DENIED;
        }
    }

    requestIndividualPermission = async (type: 'camera' | 'microphone') => {
        this.closePermissionModal();
        if (type === 'camera') {
            const state = await requestCameraPermission();
            runInAction(() => {
                this.cameraPermission = state;
                if (state === 'denied') this.activePermissionModal = ActivePermissionModal.CAMERA_DENIED;
            });
        } else {
            const state = await requestMicrophonePermission();
            runInAction(() => {
                this.micPermission = state;
                if (state === 'denied') this.activePermissionModal = ActivePermissionModal.MICROPHONE_DENIED;
            });
        }
        this.updatePermissionStatus();
    }

    updatePermissionStatus() {
        if (this.cameraPermission === 'granted' && this.micPermission === 'granted') {
            this.permissionStatus = TestStatus.SUCCESS;
        } else if (this.cameraPermission === 'denied' || this.micPermission === 'denied') {
            this.permissionStatus = TestStatus.FAILURE;
        }
    }

    closePermissionModal() {
        this.activePermissionModal = null;
    }

    redirectToBrowserSettingsHelp() {
        window.open("https://support.google.com/chrome/answer/2693767?hl=en", "_blank");
    }
    // #endregion

    // #region Speed Test
    async runSpeedTest() {
        if (this.speedTestStatus === TestStatus.RUNNING) return;

        this.speedTestStatus = TestStatus.RUNNING;
        this.progress = 0;
        this.downloadSpeed = 0;
        this.uploadSpeed = 0;

        // Setup listeners
        const progressHandler = (event: any) => {
            runInAction(() => {
                const { type, speedMbps, progress } = event.detail;
                this.speedTestType = type;
                this.progress = progress;
                if (type === 'download') {
                    this.downloadSpeed = speedMbps;
                } else {
                    this.uploadSpeed = speedMbps;
                }
            });
        };

        this.speedTester.addEventListener('progress', progressHandler);

        try {
            const result = await this.speedTester.startTest();
            runInAction(() => {
                this.downloadSpeed = result.downloadSpeedMbps;
                this.uploadSpeed = result.uploadSpeedMbps;
                this.speedTestStatus = TestStatus.SUCCESS;
                this.speedTestType = 'idle';
                this.progress = 100;
            });
        } catch (error) {
            console.error("Speed test failed", error);
            runInAction(() => {
                this.speedTestStatus = TestStatus.FAILURE;
                this.speedTestType = 'idle';
            });
        } finally {
            this.speedTester.removeEventListener('progress', progressHandler);
        }
    }

    abortSpeedTest() {
        this.speedTester.stop();
        this.speedTestStatus = TestStatus.IDLE;
        this.speedTestType = 'idle';
    }
    // #endregion

    // #region Speaker Test
    playSpeakerTest() {
        if (this.isPlayingSound) {
            this.stopSpeakerTest();
            return;
        }

        this.speakerTestStatus = TestStatus.RUNNING;
        this.isPlayingSound = true;
        this.audio = new Audio(CALL_SOUND_FILES.SOUND_TEST);

        this.audio.onended = () => {
            runInAction(() => {
                this.isPlayingSound = false;
                this.speakerTestStatus = TestStatus.SUCCESS;
            });
        };

        this.audio.onerror = () => {
            runInAction(() => {
                this.isPlayingSound = false;
                this.speakerTestStatus = TestStatus.FAILURE;
            });
        };

        this.audio.play().catch(e => {
            console.error("Failed to play sound", e);
            runInAction(() => {
                this.isPlayingSound = false;
                this.speakerTestStatus = TestStatus.FAILURE;
            });
        });
    }

    stopSpeakerTest() {
        if (this.audio) {
            this.audio.pause();
            this.audio.currentTime = 0;
        }
        this.isPlayingSound = false;
    }
    // #endregion
}
