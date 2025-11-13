import type { StaffActor } from "./staff-actor";
import { Timestamped } from "./timestampted";

export class Auditable extends Timestamped {
    public readonly creator: StaffActor | null;
    public readonly updater: StaffActor | null;

    constructor(
        createdAt: Date,
        updatedAt: Date | null,
        creator: StaffActor | null,
        updater: StaffActor | null
    ) {
        super(createdAt, updatedAt);
        this.creator = creator;
        this.updater = updater;
    }
}