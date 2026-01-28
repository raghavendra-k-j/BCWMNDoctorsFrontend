'use client';

import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup, AdminActionsGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { Building2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { BranchListContext, BranchListPageStore } from "./store";
import { BranchTableView } from "./table-view";
import { facilityMgmtNamespace, commonNamespace } from "@/i18n/namespaces";
import { facilityConfig } from "@/core/config/facility-config";
import { createBranch } from "@/features/shared/routes/admin-routes";

export default function BranchListPage() {
    const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
    const navigate = useNavigate();
    const { facilityId } = useParams<{ facilityId: string }>();
    const storeRef = useRef<BranchListPageStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new BranchListPageStore({ t, navigate });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (facilityId) {
            store.facilityId = facilityId;
            store.loadBranches();
        }
    }, [facilityId]);

    return (
        <BranchListContext.Provider value={store}>
            <Observer>
                {() => (
                    <AdminFixedMain>
                        <AdminPageHeaderBar>
                            <AdminTitleGroup>
                                <AdminPageCrumb
                                    title={t('facilitySettings.branchTitle', { ns: facilityMgmtNamespace })}
                                    icon={Building2}
                                />
                            </AdminTitleGroup>

                            <AdminActionsGroup className="justify-end">
                                <div className="flex items-center gap-2">
                                    <CreateButton
                                        text="Create Branch"
                                        onClick={() => navigate(createBranch(facilityId!))}

                                    />
                                </div>
                            </AdminActionsGroup>
                        </AdminPageHeaderBar>

                        <AdminDataTableContainer>
                            <BranchTableView />
                        </AdminDataTableContainer>
                    </AdminFixedMain>
                )}
            </Observer>
        </BranchListContext.Provider>
    );
}
