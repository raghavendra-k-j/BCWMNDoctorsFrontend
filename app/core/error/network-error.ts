import { AppError } from "./app-error";

export function createNoInternetError(): AppError {
  return new AppError({
    message: "No Internet Connection",
    description: "Please check your internet connection and try again.",
    code: "NO_INTERNET",
  });
}
