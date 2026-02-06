import { cn } from "@/ui/utils/cn";
import {
    Camera,
    Loader2,
    Mic,
    RefreshCw
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingButton } from "../components/button";
import { useMeetingZone } from "../zone-store";
import {
    InternetSpeedTile,
    PermissionTile,
    SpeakerTestTile
} from "./device-setup-components";
import {
    JoinMeetingButton,
    JoinErrorDisplay,
    MeetingStartedBanner,
    SurfacePanel,
    SurfacePanelHeader,
    SurfacePanelTile,
} from "./shared-components";
import { usePreCallStore } from "./store";

/**
 * The main container for the device setup phase, organizing permission checks, speaker tests, and network quality tests.
 * Manages the "Auto Check" workflow and provides a button to join the meeting once ready.
 */
export function DeviceSetupPanel({ className }: { className?: string }) {
    const preCallStore = usePreCallStore();
    const meetingZone = useMeetingZone();
    const deviceSetupStore = preCallStore.deviceSetupStore;
    const networkQualityStore = preCallStore.networkQualityStore;
    const { t } = preCallStore;

    return (
        <SurfacePanel className={cn("flex flex-col", className)}>
            <SurfacePanelHeader>
                <SurfacePanelTile>
                    {t("labels.deviceSetup")}
                </SurfacePanelTile>
                <Observer>
                    {() => (
                        <MeetingButton
                            size="sm"
                            variant={deviceSetupStore.isAutoChecking ? "destructive" : "ghost"}
                            onClick={() => deviceSetupStore.isAutoChecking
                                ? deviceSetupStore.stopAutoCheck()
                                : deviceSetupStore.restartAutoCheck()
                            }
                        >
                            {deviceSetupStore.isAutoChecking ? (
                                <>
                                    <Loader2 className="size-3 animate-spin" />
                                    {t("deviceActions.stopTest")}
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="size-3" />
                                    {t("deviceActions.restartCheck")}
                                </>
                            )}
                        </MeetingButton>
                    )}
                </Observer>
            </SurfacePanelHeader>


            <div className="p-4 flex flex-col gap-3 overflow-y-auto flex-1">
                <Observer>
                    {() => (
                        <PermissionTile
                            icon={Camera}
                            permissionState={meetingZone.cameraPermissionState}
                            t={t}
                            deviceType="camera"
                            isDeviceOn={deviceSetupStore.isVideoOn}
                            isToggling={deviceSetupStore.videoToggleState.isLoading}
                            isAutoChecking={deviceSetupStore.isAutoChecking}
                            onAllowClick={() => meetingZone.requestCameraPermission()}
                            onFixClick={() => meetingZone.redirectToBrowserSettingsHelp()}
                            onToggleClick={() => deviceSetupStore.toggleVideo()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <PermissionTile
                            icon={Mic}
                            permissionState={meetingZone.microphonePermissionState}
                            t={t}
                            deviceType="microphone"
                            isDeviceOn={deviceSetupStore.isMicOn}
                            isToggling={deviceSetupStore.micToggleState.isLoading}
                            isAutoChecking={deviceSetupStore.isAutoChecking}
                            onAllowClick={() => meetingZone.requestMicrophonePermission()}
                            onFixClick={() => meetingZone.redirectToBrowserSettingsHelp()}
                            onToggleClick={() => deviceSetupStore.toggleMic()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <SpeakerTestTile
                            t={t}
                            isTesting={meetingZone.isTestingSpeaker}
                            isCompleted={deviceSetupStore.speakerTestCompleted}
                            isAutoChecking={deviceSetupStore.isAutoChecking}
                            autoCheckStep={deviceSetupStore.autoCheckStep}
                            onTestClick={() => meetingZone.testSpeaker()}
                        />
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <InternetSpeedTile
                            t={t}
                            isTesting={networkQualityStore.isSpeedTestRunning}
                            lastResult={networkQualityStore.lastSpeedTestResult}
                            lastTestedTime={networkQualityStore.lastSpeedTestTime}
                            progress={networkQualityStore.speedTestProgress}
                            hasError={networkQualityStore.speedTestState.isError}
                            isAutoChecking={deviceSetupStore.isAutoChecking}
                            autoCheckStep={deviceSetupStore.autoCheckStep}
                            onTestClick={() => networkQualityStore.startSpeedTest()}
                            onStopClick={() => networkQualityStore.stopSpeedTest()}
                        />
                    )}
                </Observer>
            </div>

            <div className="p-4 border-t border-(--meeting-border-default) hidden @5xl:block">
                <Observer>
                    {() => {
                        const hasError = preCallStore.prepareJoinState.isError;
                        const canJoin = preCallStore.canJoinMeeting;
                        const liveParticipants = preCallStore.heartbeatStore.liveParticipants;
                        const profilePictureMap = preCallStore.meetingStore.profilePictureMap;
                        
                        return (
                            <>
                                {/* Show error if present and meeting not ready */}
                                {hasError && !canJoin && (
                                    <JoinErrorDisplay error={preCallStore.prepareJoinState.error} />
                                )}
                                
                                {/* Show meeting started banner when ready */}
                                {canJoin && (
                                    <MeetingStartedBanner
                                        participants={liveParticipants}
                                        message={t("status.meetingStarted")}
                                        profilePictureMap={profilePictureMap}
                                    />
                                )}
                                
                                <JoinMeetingButton
                                    label={t("actions.joinNow")}
                                    onClick={() => preCallStore.joinMeeting()}
                                    loading={preCallStore.prepareJoinState.isLoading}
                                    glowing={canJoin}
                                    className="w-full"
                                />
                            </>
                        );
                    }}
                </Observer>
            </div>
        </SurfacePanel>
    );
}
