import { Auditable } from "./auditable";
import type { StaffActor } from "./staff-actor";

export class ActivatableAuditable extends Auditable {
    public readonly isActive: boolean;
    public readonly activatedAt: Date;
    public readonly inactivatedAt: Date | null
    public readonly inactivatedReason: string | null;

    constructor(
        createdAt: Date,
        updatedAt: Date | null,
        creator: StaffActor | null,
        updater: StaffActor | null,
        isActive: boolean,
        activatedAt: Date,
        inactivatedAt: Date | null,
        inactivatedReason: string | null
    ) {
        super(createdAt, updatedAt, creator, updater);
        this.isActive = isActive;
        this.activatedAt = activatedAt;
        this.inactivatedAt = inactivatedAt;
        this.inactivatedReason = inactivatedReason;
    }
}