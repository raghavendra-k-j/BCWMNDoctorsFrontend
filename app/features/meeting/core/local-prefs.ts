import { CAMERA_STATE_PREFERENCE_KEY, MICROPHONE_STATE_PREFERENCE_KEY, FIRST_TIME_PERMISSION_MODAL_SHOWN_KEY } from "../constants";

export function saveCameraPref(enabled: boolean) {
    saveBooleanPref(CAMERA_STATE_PREFERENCE_KEY, enabled);
}

export function getCameraPref(): boolean {
    return getBooleanPref(CAMERA_STATE_PREFERENCE_KEY, true);
}

export function getMicPref(): boolean {
    return getBooleanPref(MICROPHONE_STATE_PREFERENCE_KEY, true);
}

export function saveMicPref(enabled: boolean) {
    saveBooleanPref(MICROPHONE_STATE_PREFERENCE_KEY, enabled);
}

export function getFirstTimePermissionModalShown(): boolean {
    return getBooleanPref(FIRST_TIME_PERMISSION_MODAL_SHOWN_KEY, false);
}

export function setFirstTimePermissionModalShown(shown: boolean) {
    saveBooleanPref(FIRST_TIME_PERMISSION_MODAL_SHOWN_KEY, shown);
}

//#region Private Helpers
function getBooleanPref(key: string, defaultValue: boolean): boolean {
    const strVal = localStorage.getItem(key);
    if (strVal === "true") {
        return true;
    }
    else if (strVal === "false") {
        return false;
    }
    return defaultValue;
}

function saveBooleanPref(key: string, value: boolean) {
    const strVal = value ? "true" : "false";
    localStorage.setItem(key, strVal);
}
//#endregion