import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatFullName } from "@/core/utils/name";
import type { MeetingConfig } from "@/domain/appt/models/meeting-config";
import { AttendeeRole, type MeetingDetails } from "@/domain/appt/models/meeting-details";
import { fetchMeetingDetails, getMeetingConfig } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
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

export class MeetingStore {

    t: TFunction;
    meetingLink: string;
    viewMode: MeetingViewMode;
    autoJoin: boolean;
    participantId: string;
    password: string;

    // Init state
    initDataState: DataState<void> = DataState.init();
    private _meetingDetails: MeetingDetails | null = null;
    private _meetingConfig: MeetingConfig | null = null;

    // Participants
    private _doctorParticipant: LocalParticipant | null = null;
    private _patientParticipant: LocalParticipant | null = null;
    private _localParticipant: LocalParticipant | null = null;

    profilePictureMap: Map<string, string | null> = new Map();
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
        });
    }

    mount() {
        if (this.initDataState.isInit) {
            this.loadMeetingDetails();
        }
    }

    unmount() {
        this.initDataState = DataState.init();
        this._meetingDetails = null;
        this._meetingConfig = null;
        this._localParticipant = null;
        this._doctorParticipant = null;
        this._patientParticipant = null;
        this.profilePictureMap.clear();
    }
    //#endregion


    //#region Common Getters
    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get meetingConfig(): MeetingConfig {
        return this._meetingConfig!;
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
        return this.localParticipant.id;
    }

    getProfilePictureUrl(userIdentity: string): string | null | undefined {
        return this.profilePictureMap.get(userIdentity);
    }
    //#endregion

    //#region Participant Update
    private setParticipants(meetingDetails: MeetingDetails) {
        const { attendeeRole, doctorInfo, patientInfo } = meetingDetails;
        this._doctorParticipant = {
            id: doctorInfo.doctorId,
            name: formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation),
            profilePictureUrl: doctorInfo.profilePictureUrl,
            role: AttendeeRole.DOCTOR,
        };

        this._patientParticipant = {
            id: patientInfo.patientId,
            name: formatFullName(patientInfo.name, null, patientInfo.salutation),
            profilePictureUrl: patientInfo.profilePictureUrl,
            role: AttendeeRole.PATIENT,
        };

        // Populate profile picture map for avatar display
        this.profilePictureMap.set(doctorInfo.doctorId, doctorInfo.profilePictureUrl);
        this.profilePictureMap.set(patientInfo.patientId, patientInfo.profilePictureUrl);

        switch (attendeeRole) {
            case AttendeeRole.DOCTOR:
                this._localParticipant = this._doctorParticipant;
                break;
            case AttendeeRole.PATIENT:
                this._localParticipant = this._patientParticipant;
                break;
            case AttendeeRole.GUEST:
                 const guestInfo = meetingDetails.guests?.find(g => g.meetingParticipantId === meetingDetails.meetingParticipantId);
                 if (!guestInfo) {
                     throw new Error(`Guest info not found for participant ID: ${meetingDetails.meetingParticipantId}`);
                 }
                 this._localParticipant = {
                    id: meetingDetails.meetingParticipantId,
                    name: guestInfo.name,
                    profilePictureUrl: null,
                    role: AttendeeRole.GUEST,
                 };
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
            const [meetingDetails, meetingConfig] = await Promise.all([
                fetchMeetingDetails(this.meetingLink, this.participantId, this.password).then(r => r.getOrThrow()),
                getMeetingConfig(this.meetingLink).then(r => r.getOrThrow())
            ]);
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
