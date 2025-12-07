import { useEffect, useMemo, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { Button } from "@/ui/components/button";
import { Bell, Edit, Trash2 } from "lucide-react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { Checkbox } from "@/ui/components/checkbox";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ActionCellItem } from "@/features/shared/components/table-cells/action-cell";
import {
  useNotificationMediumSettingStore,
  NotificationMediumSettingContext,
} from "./context";
import { NotificationMediumSettingStore } from "./store";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
} from "@/domain/notification-list/models/notification-medium-model";
import AddNotificationUseCase from "./add-notification-usecase";
import { Drawer, DrawerContent } from "@/ui/components/drawer";

const ALL_MEDIUMS: NotificationMediumType[] = ["email", "sms", "whatsapp", "inAppPush"];

export default function NotificationMediumSettings() {
  const storeRef = useRef<NotificationMediumSettingStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new NotificationMediumSettingStore();
  }

  return (
    <NotificationMediumSettingContext.Provider value={storeRef.current}>
      <Container />
    </NotificationMediumSettingContext.Provider>
  );
}

function Container() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<NotificationUseCaseItem | null>(null);
  const store = useNotificationMediumSettingStore();

  const onCancelAddEdit = () => {
    setShowAddForm(false);
    setEditingItem(null);
  };

  const onEdit = (notifCode: string) => {
    const item = store.useCases.find((uc) => uc.notifCode === notifCode) ?? null;
    if (!item) return;
    setEditingItem(item);
    setShowAddForm(true);
  };

  const onDelete = (label: string) => {
    if (confirm("Are you sure you want to delete this use case?")) {
      store.deleteUseCase(label);
    }
  };

  return (
    <>
      <PageInner onAddClick={() => setShowAddForm(true)} onEditClick={onEdit} onDeleteClick={onDelete} />

      <Drawer
        direction="right"
        open={showAddForm}
        onOpenChange={(isOpen) => {
          if (!isOpen) onCancelAddEdit();
        }}
      >
        <DrawerContent>
          <AddNotificationUseCase onCancel={onCancelAddEdit} initialItem={editingItem ?? undefined} />
        </DrawerContent>
      </Drawer>
    </>
  );
}

function PageInner({
  onAddClick,
  onEditClick,
  onDeleteClick,
}: {
  onAddClick: () => void;
  onEditClick: (notifCode: string) => void;
  onDeleteClick: (label: string) => void;
}) {
  const store = useNotificationMediumSettingStore();

  const [editEnabledLabel, setEditEnabledLabel] = useState<string | null>(null);
  const [stagedRow, setStagedRow] = useState<Record<string, boolean> | null>(null);

  useEffect(() => {
    store.loadUseCases();
  }, [store.currentPage, store.pageSize]);

  const columns = useMemo<ColumnDef<NotificationUseCaseItem>[]>(() => {
    const mediumColumns = ALL_MEDIUMS.map<ColumnDef<NotificationUseCaseItem>>((medium) => ({
      id: medium,
      headerRenderFn: () => (medium === "inAppPush" ? "IN-APP PUSH" : medium.toUpperCase()),
      width: { kind: "fixed", value: 120, min: 100 },
      cellRenderFn: (item) => {
        const isChecked =
          editEnabledLabel === item.label && stagedRow
            ? Boolean(stagedRow[medium])
            : store.isMediumEnabled(item.label, medium);

        return (
          <Checkbox
            key={`${item.label}-${medium}`}
            checked={isChecked}
            onCheckedChange={(checked) => {
              if (editEnabledLabel !== item.label) return;
              setStagedRow((prev) => ({ ...(prev ?? {}), [medium]: !!checked }));
            }}
            disabled={editEnabledLabel !== item.label}
          />
        );
      },
    }));

    const actionsColumn: ColumnDef<NotificationUseCaseItem> = {
      id: "actions",
      headerRenderFn: () => "Actions",
      width: { kind: "fixed", value: 200, min: 120 },
      cellRenderFn: (item) => {
        if (editEnabledLabel === item.label) {
          return (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  if (!stagedRow || !item.notifCode) return;
                  store.updateUseCase(item.notifCode, {
                    email: !!stagedRow.email,
                    sms: !!stagedRow.sms,
                    whatsapp: !!stagedRow.whatsapp,
                    inAppPush: !!stagedRow.inAppPush,
                  });
                  setEditEnabledLabel(null);
                  setStagedRow(null);
                }}
              >
                Save
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditEnabledLabel(null);
                  setStagedRow(null);
                }}
              >
                Cancel
              </Button>

              <Button variant="destructive" size="sm" onClick={() => onDeleteClick(item.label)}>
                Delete
              </Button>
            </div>
          );
        }

        return <ActionCell actions={[...getDefaultRowActions(item)]} />;
      },
    };

    return [
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (item) => <TwoColCell primaryText={item.label} />,
        width: { kind: "flex", min: 200 },
      },
      {
        id: "description",
        headerRenderFn: () => "Description",
        cellRenderFn: (item) => <TwoColCell primaryText={item.description} />,
        width: { kind: "flex", min: 250 },
      },
      ...mediumColumns,
      actionsColumn,
    ];
  }, [store, onEditClick, onDeleteClick, editEnabledLabel, stagedRow]);

  function getDefaultRowActions(item: NotificationUseCaseItem): ActionCellItem[] {
    const baseActions: ActionCellItem[] = [
      {
        label: "Edit",
        icon: Edit,
        //onClick: () => item.notifCode && onEditClick(item.notifCode),
        onClick: () => {
  if (item.notifCode) onEditClick(item.notifCode);
},

      },
      {
        label: "Delete",
        icon: Trash2,
        onClick: () => onDeleteClick(item.label),
        variant: "destructive",
      },
    ];

    if (editEnabledLabel === item.label) {
      baseActions.unshift(
        {
          label: "Save",
          onClick: () => {
            if (!stagedRow || !item.notifCode) return;
            store.updateUseCase(item.notifCode, {
              email: !!stagedRow.email,
              sms: !!stagedRow.sms,
              whatsapp: !!stagedRow.whatsapp,
              inAppPush: !!stagedRow.inAppPush,
            });
            setEditEnabledLabel(null);
            setStagedRow(null);
          },
        },
        {
          label: "Cancel",
          onClick: () => {
            setEditEnabledLabel(null);
            setStagedRow(null);
          },
        }
      );
    }

    return baseActions;
  }

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title="Notification Use Cases" icon={Bell} />
        <div className="flex items-center gap-3">
          <Button onClick={onAddClick}>Add</Button>
        </div>
      </AdminHeaderContainer>

      <AdminDataTableContainer>
        <Observer>
          {() => (
            <>
              <DataTable
                columns={columns}
                isInit={() => store.state.isInit}
                isLoading={() => store.state.isLoading}
                isError={() => store.state.isError}
                isLoaded={() => store.state.isLoaded}
                getData={() => store.paginatedUseCases}
                getError={() => store.state.error as any}
                emptyRenderFn={() => <div>No use cases found.</div>}
                errorRenderFn={(error) => <div>Error loading: {error.message}</div>}
              />

              {store.state.isLoaded && (
                <DataTableFooter
                  currentPage={store.currentPage}
                  pageSize={store.pageSize}
                  totalItems={store.useCases.length}
                  onPageChange={(page) => store.changePage(page)}
                  onPageSizeChange={(size) => store.changePageSize(size)}
                />
              )}
            </>
          )}
        </Observer>
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}