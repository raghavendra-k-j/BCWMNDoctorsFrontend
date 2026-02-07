import { PREF_KEYS } from "../constants";

export function saveCameraPref(enabled: boolean) {
    saveBooleanPref(PREF_KEYS.CAMERA_STATE, enabled);
}

export function getCameraPref(): boolean {
    return getBooleanPref(PREF_KEYS.CAMERA_STATE, true);
}

export function getMicPref(): boolean {
    return getBooleanPref(PREF_KEYS.MICROPHONE_STATE, true);
}

export function saveMicPref(enabled: boolean) {
    saveBooleanPref(PREF_KEYS.MICROPHONE_STATE, enabled);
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