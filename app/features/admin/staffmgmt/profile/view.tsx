import { globalNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ProfileViewMode } from "../details/types";
import { StaffProfileEditView } from "./edit-view";
import { StaffProfileReadView } from "./read-view";
import { StaffProfileContext, StaffProfileStore } from "./store";

export default function StaffProfilePage() {
    const storeRef = useRef<StaffProfileStore | null>(null);
    const { t } = useTranslation([staffManagementNamespace, globalNamespace]);
    if (!storeRef.current) {
        storeRef.current = new StaffProfileStore({ t });
    }
    const store = storeRef.current;
    return (
        <StaffProfileContext.Provider value={store}>
            <Observer>
                {() =>
                    store.profileViewMode === ProfileViewMode.VIEW
                        ? <StaffProfileReadView />
                        : <StaffProfileEditView />
                }
            </Observer>
        </StaffProfileContext.Provider>
    );
}

