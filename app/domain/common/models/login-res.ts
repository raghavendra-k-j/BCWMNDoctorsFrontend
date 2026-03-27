import { AuthTokenSchema, type AuthToken } from "./auth-token";
import type { CurrentUser } from "./current-user";

export class LoginRes {
    public readonly authToken: AuthToken;
    public readonly currentUser: CurrentUser;
    constructor({ authToken, currentUser }: { authToken: AuthToken; currentUser: CurrentUser }) {
        this.authToken = authToken;
        this.currentUser = currentUser;
    }
}