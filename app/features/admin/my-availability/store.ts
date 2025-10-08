import { makeObservable, observable, action, computed } from "mobx";

/**
 * My Availability Store - for doctor's personal availability management
 */
export class MyAvailabilityStore {
  // Observable state
  public isLoading: boolean = false;
  public error: string | null = null;

  // Current user's information (would come from auth/session)
  public currentUserId: number | null = null;
  public currentUserName: string = "";
  public currentUserSpecialty: string = "";

  constructor() {
    makeObservable(this, {
      isLoading: observable,
      error: observable,
      currentUserId: observable,
      currentUserName: observable,
      currentUserSpecialty: observable,

      // Computed
      isInitialized: computed,

      // Actions
      initializeForCurrentUser: action,
      clearError: action,
    });
  }

  // Computed properties
  get isInitialized(): boolean {
    return this.currentUserId !== null;
  }

  // Actions
  initializeForCurrentUser(userId: number, userName: string, specialty: string) {
    this.currentUserId = userId;
    this.currentUserName = userName;
    this.currentUserSpecialty = specialty;
  }

  clearError() {
    this.error = null;
  }
}
