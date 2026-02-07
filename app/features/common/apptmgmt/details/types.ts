import type { InAppMeetingStore } from "@/features/meeting/in-app";
import type { SessionStore } from "@/features/session/store";
import type { TFunction } from "i18next";
import type { NavigateFunction } from "react-router";

//#region Types and Interfaces
export type ApptDetailsStoreProps = {
    navigate: NavigateFunction;
    apptId: string;
    sessionStore: SessionStore;
    inAppMeetingStore: InAppMeetingStore | null;
    t: TFunction;
};

export type AppointmentDetailsViewProps = {
    // Container component props can be added here if needed
    ContainerComponent?: React.ComponentType<{ children: React.ReactNode }>;
    LoaderComponent?: React.ComponentType;
    ErrorComponent?: React.ComponentType<{ appError: any; onRetry: () => void }>;
    className?: string;
};
//#endregion
