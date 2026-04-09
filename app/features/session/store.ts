import { clearSavedAuthDetails } from "@/domain/auth/services/auth-service";
import type { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { addAuthInterceptor } from "@/infra/api/api";
import { action, computed, makeObservable, observable } from "mobx";

export class SessionStore {
    _currentUser: CurrentUser | null = null;
    _authToken: AuthToken | null = null;

    private _authInterceptorCleanup: (() => void) | null = null;
    private _isMounted = false;

    constructor() {
        makeObservable(this, {
            _currentUser: observable.ref,
            _authToken: observable.ref,
            updateSession: action,
            logout: action,
            isLoggedIn: computed,
            isAdminLoggedIn: computed,
            isPatientLoggedIn: computed,
        });
    }

    /**
     * Mount the store - set up side effects
     * Should be called once when SessionProvider mounts
     */
    mount(): void {
        if (this._isMounted) {
            console.warn("SessionStore is already mounted");
            return;
        }

        // Set up auth interceptor
        try {
            this._authInterceptorCleanup = addAuthInterceptor({
                getAuthToken: () => this._authToken
            });
            this._isMounted = true;
        } catch (error) {
            console.error("Failed to mount SessionStore:", error);
            throw error;
        }
    }

    /**
     * Unmount the store - clean up side effects
     * Should be called when SessionProvider unmounts
     */
    unmount(): void {
        if (!this._isMounted) {
            return;
        }

        // Clean up auth interceptor
        this._authInterceptorCleanup?.();
        this._authInterceptorCleanup = null;

        this._isMounted = false;
    }

    get currentUser(): CurrentUser {
        if (!this._currentUser) {
            throw new Error("No user is currently logged in");
        }
        return this._currentUser;
    }

    get patientUser(): CurrentPatientUser {
        return this.currentUser as CurrentPatientUser;
    }

    get adminUser(): CurrentStaffUser {
        return this.currentUser as CurrentStaffUser;
    }

    get isLoggedIn(): boolean {
        return this._currentUser !== null;
    }

    get isAdminLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isStaff;
    }

    get isPatientLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isPatient;
    }

    get authToken(): AuthToken | null {
        return this._authToken;
    }

    updateSession({
        currentUser,
        authToken
    }: {
        currentUser?: CurrentUser | null;
        authToken?: AuthToken | null
    }): void {
        if (currentUser !== undefined) {
            this._currentUser = currentUser;
        }
        if (authToken !== undefined) {
            this._authToken = authToken;
        }
    }

    logout(): void {
        this._currentUser = null;
        this._authToken = null;
        clearSavedAuthDetails();
    }

    /**
     * Update the current user's profile picture URL immediately after upload/remove.
     * Use this to instantly reflect profile picture changes in the UI.
     * Only call this when the logged-in user is updating their OWN profile picture.
     */
    updateProfilePictureUrl(profilePictureUrl: string | null): void {
        if (!this._currentUser) return;
        this._currentUser = this._currentUser.copyWith({ profilePictureUrl });
    }
}