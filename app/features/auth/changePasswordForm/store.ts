import { makeObservable, observable, action, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { toast } from "@/ui/components/toast";
import { AppError } from "@/core/error/app-error";
import type { NavigateFunction } from "react-router";

export class ChangePasswordStore {
  currentPassword = "";
  newPassword = "";
  confirmPassword = "";
  updateState = DataState.init<void>();
  navigate: NavigateFunction;

  constructor({ navigate }: { navigate: NavigateFunction }) {
    this.navigate = navigate;
    makeObservable(this, {
      currentPassword: observable,
      newPassword: observable,
      confirmPassword: observable,
      updateState: observable.ref,
      setCurrentPassword: action,
      setNewPassword: action,
      setConfirmPassword: action,
      changePassword: action,
    });
  }

  setCurrentPassword(value: string) {
    this.currentPassword = value;
  }

  setNewPassword(value: string) {
    this.newPassword = value;
  }

  setConfirmPassword(value: string) {
    this.confirmPassword = value;
  }

  async changePassword() {
    if (this.newPassword !== this.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    try {
      runInAction(() => {
        this.updateState = DataState.loading();
      });

      // Simulate API call and validate current password
      await new Promise((res) => setTimeout(res, 1000));
      const isCurrentPasswordCorrect = this.currentPassword === "oldpassword"; // replace with API
      if (!isCurrentPasswordCorrect) {
        toast.error("Current password is incorrect");
        runInAction(() => {
          this.updateState = DataState.init();
        });
        return;
      }

      runInAction(() => {
        this.updateState = DataState.data(undefined);
      });

      toast.success("Password changed successfully!");
      this.navigate("/admin-login"); // redirect after success
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.updateState = DataState.error(appError);
      });
      toast.error(appError.message, {
        description: appError.description,
      });
    }
  }
}
