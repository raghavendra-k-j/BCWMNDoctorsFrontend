import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { ResEither } from "@/core/utils/res-either";
import { changePassword as changePasswordApi } from "@/domain/auth/services/auth-service";
import type { UserType } from "@/domain/common/models/user-type";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

const USE_MOCK = false;
const MOCK_CURRENT_PASSWORD = "Test@1234";

async function mockDelay() {
  return new Promise((res) => setTimeout(res, 800));
}

export class ChangePasswordStore {
  currentPassword = "";
  newPassword = "";
  confirmPassword = "";
  updateState = DataState.init<void>();
  navigate: NavigateFunction;
  userType: UserType;

  constructor({ navigate, userType }: { navigate: NavigateFunction; userType: UserType }) {
    this.navigate = navigate;
    this.userType = userType;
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

      let res: ResEither<AppError, void>;

      if (USE_MOCK) {
        await mockDelay();
        if (this.currentPassword !== MOCK_CURRENT_PASSWORD) {
          res = ResEither.error(toAppError(new Error("Current password is incorrect")));
        } else {
          res = ResEither.data(undefined);
        }
      } else {
        res = await changePasswordApi({
          userType: this.userType,
          req: {
            currentPassword: this.currentPassword,
            newPassword: this.newPassword,
          },
        });
      }

      if (res.isError()) {
        const err = res.getError();
        toast.error(err.message, { description: err.description });
        runInAction(() => {
          this.updateState = DataState.init();
        });
        return;
      }

      runInAction(() => {
        this.updateState = DataState.data(undefined);
      });

      toast.success("Password changed successfully!");
      this.navigate(-1);
    } catch (error) {
      const appError = toAppError(error);
      runInAction(() => {
        this.updateState = DataState.error(appError);
      });
      toast.error(appError.message, { description: appError.description });
    }
  }
}
