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
import { ActionCell } from "@/features/shared/components/table-cells/action-cell"; // import ActionCell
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
import AddNotificationUseCase from "./AddNotificationUseCase";
import { Drawer, DrawerContent } from "@/ui/components/drawer";

const ALL_MEDIUMS: NotificationMediumType[] = ["email", "sms", "whatsapp", "push"];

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
  // when editing, keep the whole item so AddNotificationUseCase can prefill values
  const [editingItem, setEditingItem] = useState<NotificationUseCaseItem | null>(null);

  const store = useNotificationMediumSettingStore();

  const onCancelAddEdit = () => {
    setShowAddForm(false);
    setEditingItem(null);
  };

  const onEdit = (label: string) => {
    // find the item in store and open the add/edit form with initial values
    const item = store.useCases.find((uc) => uc.label === label) ?? null;
    if (!item) return;
    setEditingItem(item);
    setShowAddForm(true);
  };

  const onDelete = (label: string) => {
    if (confirm("Are you sure you want to delete this use case?")) {
      store.useCases = store.useCases.filter((uc) => uc.label !== label);
    }
  };

  return (
    <>
      <PageInner onAddClick={() => setShowAddForm(true)} onEditClick={onEdit} onDeleteClick={onDelete} />

      <Drawer
        direction="right"
        open={showAddForm}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            onCancelAddEdit();
          }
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
  onEditClick: (label: string) => void;
  onDeleteClick: (label: string) => void;
}) {
  const store = useNotificationMediumSettingStore();

  // track which row is allowed to be edited inline (only that row's checkboxes become enabled)
  const [editEnabledLabel, setEditEnabledLabel] = useState<string | null>(null);
  // staged edits for the row currently in edit mode. keyed by medium name
  const [stagedRow, setStagedRow] = useState<Record<string, boolean> | null>(null);

  useEffect(() => {
    store.loadUseCases();
  }, [store.currentPage, store.pageSize]);

  const columns = useMemo<ColumnDef<NotificationUseCaseItem>[]>(() => {
    const mediumColumns = ALL_MEDIUMS.map<ColumnDef<NotificationUseCaseItem>>((medium) => ({
      id: medium,
      headerRenderFn: () => medium.toUpperCase(),
      width: { kind: "fixed", value: 100, min: 100 },
      cellRenderFn: (item) => {
        // when a row is in edit mode use stagedRow values, otherwise use store
        const isChecked = editEnabledLabel === item.label && stagedRow
          ? Boolean(stagedRow[medium])
          : store.isMediumEnabled(item.label, medium);
        // Debug: log the computed checked state for each cell so we can trace incorrect ticks
        // This will show up in the browser console during runtime
        // eslint-disable-next-line no-console
        console.debug("NotificationMedium cell", { label: item.label, medium, isChecked });
        return (
          <Checkbox
            // give each checkbox a stable unique key to avoid possible DOM reuse issues
            key={`${item.label}-${medium}`}
            checked={isChecked}
            onCheckedChange={(checked) => {
              // only allow toggling when this row is enabled for edit
              if (editEnabledLabel !== item.label) return;
              // update stagedRow
              setStagedRow((prev) => ({ ...(prev ?? {}), [medium]: !!checked }));
            }}
            // disable the checkbox unless this row has edit enabled
            disabled={editEnabledLabel !== item.label}
            // data attribute for quick inspection in DOM
            data-checked={String(isChecked)}
            data-edit-enabled={String(editEnabledLabel === item.label)}
          />
        );
      },
    }));

    // Actions column with ActionCell component like EmailTemplateSettings
    const actionsColumn: ColumnDef<NotificationUseCaseItem> = {
      id: "actions",
      headerRenderFn: () => "Actions",
      width: { kind: "fixed", value: 180, min: 120 },
      cellRenderFn: (item) => {
        // when this row is being edited, render inline Save/Cancel buttons so the user
        // can see the actions immediately without opening the action popover
        if (editEnabledLabel === item.label) {
          return (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  if (!stagedRow) return;
                  store.updateUseCase(item.label, {
                    email: !!stagedRow.email,
                    sms: !!stagedRow.sms,
                    whatsapp: !!stagedRow.whatsapp,
                    push: !!stagedRow.push,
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

              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDeleteClick(item.label)}
              >
                Delete
              </Button>
            </div>
          );
        }

        return (
          <ActionCell
            actions={[...getDefaultRowActions(item)]}
          />
        );
      },
    };

    return [
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (item) => <TwoColCell primaryText={item.label} />,
        width: { kind: "flex", min: 200 },
      },
      ...mediumColumns,
      actionsColumn,
    ];
  }, [store, onEditClick, onDeleteClick, editEnabledLabel, stagedRow]);

  // create actions for each row; extracted so we can include Save/Cancel when editing
  function getDefaultRowActions(item: NotificationUseCaseItem): ActionCellItem[] {
    const baseActions: ActionCellItem[] = [
      {
        label: "Edit",
        icon: Edit,
        onClick: () => {
          // open the add/edit form in the container with this item's label
          onEditClick(item.label);
        },
      },
      {
        label: "Delete",
        icon: Trash2,
        onClick: () => onDeleteClick(item.label),
        variant: "destructive",
      },
    ];

  // if this row is currently being edited inline, add Save and Cancel actions
  // (preserved for any other UI that enables inline editing)
  if (editEnabledLabel === item.label) {
      baseActions.unshift(
        {
          label: "Save",
          onClick: () => {
            if (!stagedRow) return;
            // persist stagedRow to store
            store.updateUseCase(item.label, {
              email: !!stagedRow.email,
              sms: !!stagedRow.sms,
              whatsapp: !!stagedRow.whatsapp,
              push: !!stagedRow.push,
            });
            setEditEnabledLabel(null);
            setStagedRow(null);
          },
        },
        {
          label: "Cancel",
          onClick: () => {
            // discard staged changes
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
