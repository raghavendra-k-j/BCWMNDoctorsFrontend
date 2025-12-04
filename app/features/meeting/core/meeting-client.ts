import type { JoinParams } from "./modals";

export abstract class MeetingClient {
    abstract join(params: JoinParams): Promise<void>;
}