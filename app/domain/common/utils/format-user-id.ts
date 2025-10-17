import type { UserId } from "../types/user-id";

export function formatUserId(userId: UserId): string {
    return userId.toString().padStart(5, '0');
}