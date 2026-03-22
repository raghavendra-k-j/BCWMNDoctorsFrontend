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
    ContainerComponent?: React.ComponentType<{ children: React.ReactNode; className?: string; scrollable?: boolean }>;
    LoaderComponent?: React.ComponentType;
    ErrorComponent?: React.ComponentType<{ error: any; onRetry: () => void; className?: string }>;
    className?: string;
};
//#endregion
