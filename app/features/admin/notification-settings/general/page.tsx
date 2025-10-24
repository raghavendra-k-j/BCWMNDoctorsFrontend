import { useRef } from "react";
import { AdminNotificationSettingsGeneralContext } from "./context";
import { AdminNotificationSettingsGeneralStore } from "./store";

export default function AdminNotificationSettingsGeneralPage() {
    const storeRef = useRef<AdminNotificationSettingsGeneralStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminNotificationSettingsGeneralStore();
    }

    return (
        <AdminNotificationSettingsGeneralContext.Provider value={storeRef.current}>
            <GeneralSettings />
        </AdminNotificationSettingsGeneralContext.Provider>
    );
}

function GeneralSettings() {
    return (
        <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-4">
                    <div className="rounded-xl border p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <label className="text-base font-medium">Notifications</label>
                                <p className="text-sm text-gray-600">Master switch for all outbound notifications</p>
                            </div>
                            <input type="checkbox" defaultChecked className="w-4 h-4" />
                        </div>
                    </div>

                    <div className="rounded-xl border p-4">
                        <label className="text-base font-medium block mb-2">Quiet Hours</label>
                        <div className="flex items-center gap-3">
                            <span className="text-sm">From (24h)</span>
                            <input type="number" min={0} max={23} defaultValue={22} className="w-20 p-1 border border-gray-300 rounded" />
                            <span>To (24h)</span>
                            <input type="number" min={0} max={23} defaultValue={7} className="w-20 p-1 border border-gray-300 rounded" />
                            <span>Timezone</span>
                            <select className="p-1 border border-gray-300 rounded">
                                <option>Asia/Kolkata (IST)</option>
                                <option>UTC</option>
                            </select>
                        </div>
                    </div>

                    <div className="rounded-xl border p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <label className="text-base font-medium">Digest Mode</label>
                                <p className="text-sm text-gray-600">Bundle low-priority updates into a periodic summary.</p>
                            </div>
                            <input type="checkbox" className="w-4 h-4" />
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div>
                                <label className="block text-sm font-medium mb-1">Frequency</label>
                                <select className="w-full p-1 border border-gray-300 rounded">
                                    <option>Daily</option>
                                    <option>Weekly</option>
                                    <option>Monthly</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Send Time (24h)</label>
                                <input type="number" min={0} max={23} defaultValue={9} className="w-full p-1 border border-gray-300 rounded" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border p-4">
                        <label className="text-base font-medium block mb-2">Categories</label>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {[
                                "Critical & Security",
                                "Product Updates",
                                "Marketing & Promotions",
                            ].map((c) => (
                                <div key={c} className="flex items-center justify-between rounded-lg border p-3">
                                    <span>{c}</span>
                                    <input type="checkbox" defaultChecked className="w-4 h-4" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-xl border p-4">
                        <h3 className="text-base font-medium mb-2">Channel Visibility</h3>
                        <p className="text-sm text-gray-600 mb-4">Turn specific channels on/off</p>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <span>Email</span>
                                <input type="checkbox" defaultChecked className="w-4 h-4" />
                            </div>
                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <span>SMS</span>
                                <input type="checkbox" defaultChecked className="w-4 h-4" />
                            </div>
                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <span>WhatsApp</span>
                                <input type="checkbox" defaultChecked className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}