import { appEnv } from "../config/app-env";
import dayjs from "dayjs";

export function formatDate(date: Date): string {
    return dayjs(date).format(appEnv.dateFormat);
}

export function formatDateTime(date: Date): string {
    return dayjs(date).format(appEnv.dateTimeFormat);
}

export function formatTime(date: Date): string {
    return dayjs(date).format(appEnv.timeFormat);
}