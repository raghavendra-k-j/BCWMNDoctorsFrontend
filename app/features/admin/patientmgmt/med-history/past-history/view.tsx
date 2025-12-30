'use client';

import { useEffect, useMemo, useState } from "react";
import { PastHistoryContext } from "./context";
import { PastHistoryStore } from "./store";
import PastHistoryAdd from "./add";
import clsx from "clsx";

type TabType = "ADD" | "LIST";

export default function PastHistoryView() {
    const store = useMemo(() => new PastHistoryStore(), []);
    const [activeTab, setActiveTab] = useState<TabType>("ADD");

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PastHistoryContext.Provider value={store}>
            <div className="p-4">

                {/* Tabs */}
                <div className="border-b mb-4 flex gap-6">
                    <button
                        onClick={() => setActiveTab("ADD")}
                        className={clsx(
                            "pb-2 font-medium",
                            activeTab === "ADD"
                                ? "text-green-600 border-b-2 border-green-600"
                                : "text-gray-500"
                        )}
                    >
                        ADD
                    </button>

                    <button
                        onClick={() => setActiveTab("LIST")}
                        className={clsx(
                            "pb-2 font-medium",
                            activeTab === "LIST"
                                ? "text-green-600 border-b-2 border-green-600"
                                : "text-gray-500"
                        )}
                    >
                        LIST
                    </button>
                </div>

                {/* Tab Content */}
                {activeTab === "ADD" && (
                    <div className="mt-4">
                        <PastHistoryAdd />
                    </div>
                )}

                {activeTab === "LIST" && (
                    <div className="mt-4">
                        {/* Empty LIST tab */}
                    </div>
                )}

            </div>
        </PastHistoryContext.Provider>
    );
}
