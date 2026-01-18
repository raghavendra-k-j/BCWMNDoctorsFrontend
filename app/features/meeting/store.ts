import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatFullName } from "@/core/utils/name";
import type { MeetingConfig } from "@/domain/appt/models/meeting-config";
import { AttendeeRole, type MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingConfig, getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { v4 as uuidv4 } from "uuid";
import { MeetingViewMode, type LocalParticipant } from "./models";

//#region Types

export type MeetingStoreParams = {
    meetingLink: string;
    autoJoin: boolean;
    viewMode: MeetingViewMode;
    t: TFunction;
    participantId: string;
    password: string;
}

//#endregion

/**
 * MeetingStore manages the meeting state, including meeting details, configuration,
 * and participant information. It handles data loading and provides role-based
 * access to participant information.
 */
export class MeetingStore {

    //#region Properties

    // Public configuration
    t: TFunction;
    meetingLink: string;
    viewMode: MeetingViewMode;
    autoJoin: boolean;
    participantId: string;
    password: string;

    // Init state
    initDataState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;
    _meetingConfig: MeetingConfig | null = null;

    // Participants
    _doctorParticipant: LocalParticipant | null = null;
    _patientParticipant: LocalParticipant | null = null;
    _localParticipant: LocalParticipant | null = null;
    _guestParticipantLocalId: string | null = null;

    /**
     * Map of userIdentity (doctorId/patientId) to profile picture URL.
     * Used to display actual profile pictures in video tiles and avatars.
     */
    profilePictureMap: Map<string, string | null> = new Map();

    /**
     * Unique session identifier for this browser tab (format: meetingId:uuid).
     * Used to detect when the same meeting is joined from another tab.
     */
    private _browserMeetingSessionId: string | null = null;
    //#endregion

    //#region Initialization
    constructor(params: MeetingStoreParams) {
        this.t = params.t;
        this.meetingLink = params.meetingLink;
        this.viewMode = params.viewMode ?? MeetingViewMode.PAGE;
        this.autoJoin = params.autoJoin ?? false;
        this.participantId = params.participantId;
        this.password = params.password;
        makeObservable(this, {
            initDataState: observable.ref,
            _meetingDetails: observable.ref,
            _meetingConfig: observable.ref,
        });
    }
    //#endregion

    //#region Common Getters

    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get meetingConfig(): MeetingConfig {
        return this._meetingConfig!;
    }

    get optLocalParticipant(): LocalParticipant | null {
        return this._localParticipant;
    }

    get localParticipant(): LocalParticipant {
        return this._localParticipant!;
    }

    get doctorParticipant(): LocalParticipant {
        return this._doctorParticipant!;
    }

    get patientParticipant(): LocalParticipant {
        return this._patientParticipant!;
    }

    get localParticipantId(): string {
        if (this._localParticipant) {
            return this._localParticipant.id;
        }
        return this._guestParticipantLocalId!;
    }

    /**
     * Gets the profile picture URL for a participant by their userIdentity.
     * Returns undefined if no profile picture is available.
     */
    getProfilePictureUrl(userIdentity: string): string | null | undefined {
        return this.profilePictureMap.get(userIdentity);
    }

    /** Gets the current browser session ID. Must call generateBrowserMeetingSessionId first. */
    get browserMeetingSessionId(): string {
        return this._browserMeetingSessionId!;
    }

    /**
     * Generates a unique session ID for this browser tab.
     * Format: meetingId:uuid
     */
    generateBrowserMeetingSessionId(): string {
        this._browserMeetingSessionId = `${this.meetingDetails.apptId}:${uuidv4()}`;
        return this._browserMeetingSessionId;
    }
    //#endregion

    //#region Participant Update
    private createParticipant(
        id: string,
        name: string,
        profilePictureUrl: string | undefined | null,
        role: AttendeeRole
    ): LocalParticipant {
        return { id, name, profilePictureUrl, role };
    }

    private setParticipants(meetingDetails: MeetingDetails) {
        const { attendeeRole, doctorInfo, patientInfo } = meetingDetails;

        this._doctorParticipant = this.createParticipant(
            doctorInfo.doctorId,
            formatFullName(doctorInfo.firstName, doctorInfo.lastName),
            doctorInfo.profilePictureUrl,
            AttendeeRole.DOCTOR
        );

        this._patientParticipant = this.createParticipant(
            patientInfo.patientId,
            patientInfo.name,
            patientInfo.profilePictureUrl,
            AttendeeRole.PATIENT
        );

        // Populate profile picture map for avatar display
        this.profilePictureMap.set(doctorInfo.doctorId, doctorInfo.profilePictureUrl ?? null);
        this.profilePictureMap.set(patientInfo.patientId, patientInfo.profilePictureUrl ?? null);

        switch (attendeeRole) {
            case AttendeeRole.DOCTOR:
                this._localParticipant = this._doctorParticipant;
                break;
            case AttendeeRole.PATIENT:
                this._localParticipant = this._patientParticipant;
                break;
            case AttendeeRole.CO_HOST:
            case AttendeeRole.CO_PARTICIPANT:
                this._guestParticipantLocalId = meetingDetails.guestUserId!;
                this._localParticipant = null;
                break;
            default:
                throw new Error(`Invalid attendee role: ${attendeeRole}`);
        }
    }
    //#endregion

    //#region Data Loading
    async loadMeetingDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const meetingDetails = (await getMeetingDetails(this.meetingLink, this.participantId, this.password)).getOrThrow();
            const meetingConfig = (await getMeetingConfig(this.meetingLink)).getOrThrow();
            this.setParticipants(meetingDetails);
            runInAction(() => {
                this._meetingDetails = meetingDetails;
                this._meetingConfig = meetingConfig;
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to load meeting details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion
}
