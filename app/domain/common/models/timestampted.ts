export class Timestamped {
    public readonly createdAt: Date;
    public readonly updatedAt: Date | null;

    constructor(createdAt: Date, updatedAt: Date | null) {
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}