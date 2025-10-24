import { useRef } from "react";
import { AdminNotificationSettingsSMSContext } from "./context";
import { AdminNotificationSettingsSMSStore } from "./store";

export default function AdminNotificationSettingsSMSPage() {
    const storeRef = useRef<AdminNotificationSettingsSMSStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminNotificationSettingsSMSStore();
    }

    return (
        <AdminNotificationSettingsSMSContext.Provider value={storeRef.current}>
            <div className="p-6">
                <h1 className="text-2xl font-semibold">SMS Settings</h1>
                <p>Coming soon...</p>
            </div>
        </AdminNotificationSettingsSMSContext.Provider>
    );
}