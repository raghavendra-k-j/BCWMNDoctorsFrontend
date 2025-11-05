import { AuthToken } from "./auth-token";
import type { CurrentUser } from "./current-user";

export class LoginRes {
    public readonly authToken: AuthToken;
    public readonly currentUser: CurrentUser;

    constructor({ token, user }: { token: AuthToken; user: CurrentUser }) {
        this.authToken = token;
        this.currentUser = user;
    }
}