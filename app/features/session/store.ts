import { clearSavedAuthDetails, refreshAuthToken, saveAuthToken, updateAuthTokenInStorage } from "@/domain/auth/services/auth-service";
import type { AdminUser } from "@/domain/common/models/admin-user";
import type { AuthToken } from "@/domain/common/models/auth-token";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { addAuthInterceptor } from "@/infra/api/api";
import { action, makeObservable, observable } from "mobx";

export class SessionStore {
    _currentUser: CurrentUser | null = null;
    _authToken: AuthToken | null = null;

    constructor() {
        makeObservable(this, {
            _currentUser: observable.ref,
            _authToken: observable.ref,
            updateSession: action,
            logout: action,
        });
        this.setUpAuthInterceptor();
    }

    private setUpAuthInterceptor() {
        addAuthInterceptor({
            getAuthToken: () => this._authToken,
            getNewAuthToken: async () => {
                try {
                    const res = (await refreshAuthToken({
                        refreshToken: this._authToken?.refreshToken ?? ""
                    })).getOrThrow();
                    this._authToken = res;
                    updateAuthTokenInStorage({ authToken: res });
                    return res;
                }
                catch (error) {
                    this.logout();
                    clearSavedAuthDetails();
                    return null;
                }
            },
        });
    }

    get currentUser(): CurrentUser {
        return this._currentUser!;
    }

    get adminUser(): AdminUser {
        return this.currentUser as AdminUser;
    }

    get isLoggedIn(): boolean {
        return this._currentUser !== null;
    }

    get isAdminLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isAdmin;
    }


    get isPatientLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isPatient;
    }

    get authToken(): AuthToken {
        return this._authToken!;
    }

    updateSession({ currentUser, authToken }: { currentUser?: CurrentUser | null; authToken?: AuthToken | null }) {
        if (currentUser !== undefined) this._currentUser = currentUser;
        if (authToken !== undefined) this._authToken = authToken;
    }

    logout() {
        this._currentUser = null;
        this._authToken = null;
        clearSavedAuthDetails();
    }

}
