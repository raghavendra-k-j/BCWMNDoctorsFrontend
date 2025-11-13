import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { SearchInput } from "@/ui/components/search-input";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { PatientListPageContext, PatientListPageStore, usePatientListPageStore } from "./store";
import { PatientTableView } from "./table-view";

export default function PatientListPage() {
    const storeRef = useRef<PatientListPageStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new PatientListPageStore({
            navigate: navigate,
        });
    }

    return (
        <PatientListPageContext.Provider value={storeRef.current}>
            <PageInner />
        </PatientListPageContext.Provider>
    );
}

function PageInner() {
    const store = usePatientListPageStore();

    useEffect(() => {
        store.loadPatientsList();
    }, []);

    return (
        <Observer>
            {() => (
                <AdminFixedMain>
                    <Header />
                    <AdminDataTableContainer>
                        <PatientTableView />
                    </AdminDataTableContainer>
                </AdminFixedMain>
            )}
        </Observer>
    );
}

function Header() {
    const store = usePatientListPageStore();
    const navigate = useNavigate();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Patients"
                    icon={Users}
                />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-lg"
                    placeholder="Search patients..."
                    onTextChanged={(text) => { store.changeSearchQuery(text) }}
                />
                <FilterByStatusPopover
                    isActive={() => store.filterIsActive}
                    onChange={(status) => store.changeActiveStatus(status)}
                />
                <CreateButton
                    onClick={() => navigate("/admin/patients/new")}
                    text="New Patient"
                />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}