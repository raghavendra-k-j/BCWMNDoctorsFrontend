import { useEffect, useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { Checkbox } from "@/ui/components/checkbox";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { useNotificationMediumSettingStore, NotificationMediumSettingContext } from "./context";
import { NotificationMediumSettingStore } from "./store";
import type { NotificationUseCaseItem, NotificationMediumType } from "./types";

const ALL_MEDIUMS: NotificationMediumType[] = ["email", "sms", "whatsapp", "push"];

export default function NotificationMediumSettings() {
  const store = new NotificationMediumSettingStore();

  return (
    <NotificationMediumSettingContext.Provider value={store}>
      <PageInner />
    </NotificationMediumSettingContext.Provider>
  );
}

function PageInner() {
  const store = useNotificationMediumSettingStore();

  useEffect(() => {
    store.loadUseCases();
  }, []);

  const columns = useMemo<ColumnDef<NotificationUseCaseItem>[]>(() => {
    const mediumColumns = ALL_MEDIUMS.map<ColumnDef<NotificationUseCaseItem>>((medium) => ({
      id: medium,
      headerRenderFn: () => medium.toUpperCase(),
      width: { kind: "fixed", value: 100, min: 100 },
      cellRenderFn: (item) => (
        <Checkbox
          checked={store.isMediumEnabled(item.id, medium)}
          onCheckedChange={(checked) => {
            store.toggleMedium(item.id, medium, !!checked);
          }}
        />
      ),
    }));

    return [
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (item) => (
          <TwoColCell primaryText={item.label} secondaryText={item.description} />
        ),
      },
      ...mediumColumns,
    ];
  }, [store]);

  return (
    <AdminFixedMain>
      <AdminDataTableContainer>
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => store.state.isInit}
              isLoading={() => store.state.isLoading}
              isError={() => store.state.isError}
              isLoaded={() => store.state.isLoaded}
              getData={() => store.useCases}
              getError={() => store.state.error as any}
              emptyRenderFn={() => <div>No use cases found.</div>}
              errorRenderFn={(error) => <div>Error loading: {error.message}</div>}
            />
          )}
        </Observer>
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}
