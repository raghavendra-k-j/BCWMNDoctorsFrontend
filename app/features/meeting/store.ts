import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatFullName } from "@/core/utils/name";
import { AttendeeRole, type MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { type LocalParticipant } from "./models";
import { v4 as uuidv4 } from 'uuid';


export type MeetingStoreParams = {
    meetingLink: string;
    t: TFunction;
}

export class MeetingStore {

    t: TFunction;
    meetingLink: string;

    initDataState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;

    _doctorParticipant: LocalParticipant | null = null;
    _patientParticipant: LocalParticipant | null = null;
    _localParticipant: LocalParticipant | null = null;
    _guestParticipantLocalId: string | null = null;

    constructor(params: MeetingStoreParams) {
        this.t = params.t;
        this.meetingLink = params.meetingLink;

        makeObservable(this, {
            initDataState: observable.ref,
            _meetingDetails: observable.ref,
        });
    }

    //#region Common Getters
    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get isCurrentUserDoctor(): boolean {
        return this.meetingDetails.attendeeRole === AttendeeRole.DOCTOR;
    }

    get isCurrentUserPatient(): boolean {
        return this.meetingDetails.attendeeRole === AttendeeRole.PATIENT;
    }

    get isCurrentUserCoHost(): boolean {
        return this.meetingDetails.attendeeRole === AttendeeRole.CO_HOST;
    }

    get isCurrentUserCoParticipant(): boolean {
        return this.meetingDetails.attendeeRole === AttendeeRole.CO_PARTICIPANT;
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
    //#endregion

    //#region Local and Remote Participant Management
    private createParticipant(
        id: string,
        name: string,
        profilePictureUrl: string | undefined | null,
        role: AttendeeRole
    ): LocalParticipant {
        return { id, name, profilePictureUrl, role };
    }

    private setParticipants(meetingDetails: MeetingDetails) {
        const { attendeeRole: attendeeRole, doctorInfo, patientInfo } = meetingDetails;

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

        switch (attendeeRole) {
            case AttendeeRole.DOCTOR:
                this._localParticipant = this._doctorParticipant;
                break;
            case AttendeeRole.PATIENT:
                this._localParticipant = this._patientParticipant;
                break;
            case AttendeeRole.CO_HOST:
            case AttendeeRole.CO_PARTICIPANT:
                this._guestParticipantLocalId = uuidv4();
                this._localParticipant = null;
                break;
            default:
                throw new Error("Invalid meeting link type");
        }
    }
    //#endregion

    //#region Data Loading
    async loadMeetingDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const meetingDetails = (await getMeetingDetails(this.meetingLink)).getOrThrow();
            this.setParticipants(meetingDetails);
            runInAction(() => {
                this._meetingDetails = meetingDetails;
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to fetch meeting details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion
}
