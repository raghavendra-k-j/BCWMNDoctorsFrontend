import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { DoctorUnavailability } from "@/domain/availability/models/doctor-unavailability";
import type { StaffId } from "@/domain/common/types/staff-id";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { SearchInput } from "@/ui/components/search-input";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { DoctorUnavailabilityContext, useDoctorUnavailabilityStore } from "./context";
import { DoctorUnavailabilityStore } from "./store";
import { UpsertDoctorUnavailabilityView } from "./upsert-view";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

export type DoctorUnavailabilityPageProps = {
    userId: StaffId;
};

export default function DoctorUnavailabilityPage({ userId }: DoctorUnavailabilityPageProps) {
    const storeRef = useRef<DoctorUnavailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DoctorUnavailabilityStore({ userId: userId });
    }
    const store = storeRef.current;
    return (
        <DoctorUnavailabilityContext.Provider value={store}>
            <PageInner />
            <DoctorUnavailabilityUpsertDrawer userId={store.userId} />
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen) {
                        return null;
                    }
                    const deleteId = store.deletingUnavailabilityId;
                    if (deleteId === null) {
                        return null;
                    }
                    return (<DeleteConfirmationDialog
                        open={store.isDeleteConfirmationOpen}
                        onOpenChange={(open) => {
                            if (!open) store.closeDeleteConfirmation();
                        }}
                        title="Confirm Deletion"
                        description="Are you sure you want to delete this offline hour? This action cannot be undone."
                        onConfirm={() => store.deleteUnavailability(deleteId)}
                    />);
                }}
            </Observer>
        </DoctorUnavailabilityContext.Provider>
    );
}

function PageInner() {
    const store = useDoctorUnavailabilityStore();

    useEffect(() => {
        store.loadUnavailabilityList();
    }, [store]);

    return (<AdminScrollableContainer className="p-6">
        <PanelCard>
            <PanelHeader className="px-4 py-2 justify-between flex-row items-center gap-4">
                <PanelTitle>Offline Hours</PanelTitle>
                <div className="flex flex-row items-center gap-2 flex-1 justify-end">
                    <Observer>
                        {() => (
                            <SearchInput
                                className="flex-1 max-w-md"
                                value={store.searchQuery}
                                placeholder="Search offline hours by reason"
                                onTextChanged={(text) => store.changeSearchQuery(text)}
                            />
                        )}
                    </Observer>
                    <CreateButton onClick={() => store.openUpsertDrawer()} text="Add Offline Hours" />
                </div>
            </PanelHeader>
            <DoctorUnavailabilityTable />
        </PanelCard>
    </AdminScrollableContainer>);
}

function DoctorUnavailabilityTable() {
    const store = useDoctorUnavailabilityStore();
    const columns = useMemo<ColumnDef<DoctorUnavailability>[]>(() => [
        {
            id: "date",
            headerRenderFn: () => "Date",
            cellRenderFn: (item: DoctorUnavailability) => (
                <div className="flex flex-row gap-4 items-center">
                    <CalendarAvatar
                        textSizeClass="text-sm"
                        date={item.date}
                        monthClassName="text-[10px]"
                    />
                    <div className="font-medium">{formatDate(item.date)}</div>
                </div>
            ),
            width: { kind: "fixed", value: 180, min: 180 },
        },
        {
            id: "reason",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item: DoctorUnavailability) => <div className="truncate">{item.reason}</div>,
            width: { kind: "flex", value: 1, min: 200 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item: DoctorUnavailability) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => store.onClickEdit(item.id)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => store.onClickDelete(item.id),
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80, min: 80 },
        },
    ], [store]);
    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.unavailabilityListState.isInit}
                isLoading={() => store.unavailabilityListState.isLoading}
                isError={() => store.unavailabilityListState.isError}
                isLoaded={() => store.unavailabilityListState.isLoaded}
                getError={() => store.unavailabilityListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadUnavailabilityList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No offline hours logged for this doctor."
                    />
                )}
            />
            <Observer>
                {() => store.unavailabilityListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.res.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}


function DoctorUnavailabilityUpsertDrawer({ userId }: { userId: number }) {
    const store = useDoctorUnavailabilityStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUpsertDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDrawer();
                        }
                    }}
                >
                    <DrawerContent className="!max-w-lg">
                        <UpsertDoctorUnavailabilityView
                            userId={userId}
                            id={store.unavailabilityId}
                            onClose={() => store.closeUpsertDrawer()}
                            onSave={(id: number) => {
                                store.closeUpsertDrawer();
                                store.loadUnavailabilityList();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}