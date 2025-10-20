// reset-password/store.ts
import { makeObservable, observable, action, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { toast } from "@/ui/components/toast";
import { AppError } from "@/core/error/app-error";
import type { NavigateFunction } from "react-router";

export class ResetPasswordStore {
  newPassword = "";
  confirmPassword = "";
  resetState = DataState.init<void>();
  navigate: NavigateFunction;

  constructor({ navigate }: { navigate: NavigateFunction }) {
    this.navigate = navigate;
    makeObservable(this, {
      newPassword: observable,
      confirmPassword: observable,
      resetState: observable.ref,
      setNewPassword: action,
      setConfirmPassword: action,
      resetPassword: action,
    });
  }

  setNewPassword(value: string) {
    this.newPassword = value;
  }

  setConfirmPassword(value: string) {
    this.confirmPassword = value;
  }

  async resetPassword() {
    if (this.newPassword !== this.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      runInAction(() => {
        this.resetState = DataState.loading();
      });

      // Simulate API call
      await new Promise((res) => setTimeout(res, 1000));

      runInAction(() => {
        this.resetState = DataState.data(undefined);
      });

      toast.success("Your password has been successfully reset. Please login again!");
      this.navigate("/admin-login");
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.resetState = DataState.error(appError);
      });
      toast.error(appError.message, {
        description: appError.description,
      });
    }
  }
}
