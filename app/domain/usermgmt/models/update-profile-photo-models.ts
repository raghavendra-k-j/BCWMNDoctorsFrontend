import type { UserId } from "@/domain/common/types/user-id";

export class UpdateProfilePhotoReq {
    public readonly userId: UserId;
    public readonly photoBlob: Blob | null;

    constructor({
        userId,
        photoBlob
    }: {
        userId: UserId;
        photoBlob: Blob | null;
    }) {
        this.userId = userId;
        this.photoBlob = photoBlob;
    }
}

export class UpdateProfilePhotoRes {
    public readonly profileUrl: string | null;

    constructor({ profileUrl }: { profileUrl: string | null }) {
        this.profileUrl = profileUrl;
    }
}