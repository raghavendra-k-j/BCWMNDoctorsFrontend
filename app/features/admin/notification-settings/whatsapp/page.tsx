import { useRef } from "react";
import { AdminNotificationSettingsWhatsappContext } from "./context";
import { AdminNotificationSettingsWhatsappStore } from "./store";

export default function AdminNotificationSettingsWhatsappPage() {
    const storeRef = useRef<AdminNotificationSettingsWhatsappStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminNotificationSettingsWhatsappStore();
    }

    return (
        <AdminNotificationSettingsWhatsappContext.Provider value={storeRef.current}>
            <div className="p-6">
                <h1 className="text-2xl font-semibold">WhatsApp Settings</h1>
                <p>Coming soon...</p>
            </div>
        </AdminNotificationSettingsWhatsappContext.Provider>
    );
}