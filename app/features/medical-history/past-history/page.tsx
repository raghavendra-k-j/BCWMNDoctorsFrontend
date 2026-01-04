import { useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { PastHistoryContext } from "./context";
import { PastHistoryStore } from "./store";
import type { PastHistoryRow } from "@/domain/medical-history/models/past-history";

import {
  AdminPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { History } from "lucide-react";

export default function PastHistorySection() {
  const store = useMemo(() => new PastHistoryStore(), []);

  useEffect(() => {
    void store.loadPastHistory();
  }, [store]);

  const columns = useMemo<ColumnDef<PastHistoryRow>[]>(() => [
    {
      id: "disease",
      headerRenderFn: () => "Disease",
      cellRenderFn: (row) => (
        <span className="font-medium">{row.disease}</span>
      ),
    },
    {
      id: "status",
      headerRenderFn: () => "Status",
      cellRenderFn: (row) => {
        const index =
          store.pastHistoryState.value?.findIndex(
            (r) => r.disease === row.disease
          ) ?? 0;

        return (
          <select
            value={row.status}
            onChange={(e) =>
              store.updateField(index, "status", e.target.value)
            }
            className="border rounded px-2 py-1"
          >
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        );
      },
    },
    {
      id: "since",
      headerRenderFn: () => "Since",
      cellRenderFn: (row) => {
        const index =
          store.pastHistoryState.value?.findIndex(
            (r) => r.disease === row.disease
          ) ?? 0;

        return (
          <input
            value={row.since}
            onChange={(e) =>
              store.updateField(index, "since", e.target.value)
            }
            className="border rounded px-2 py-1 w-24"
          />
        );
      },
    },
    {
      id: "notes",
      headerRenderFn: () => "Notes",
      cellRenderFn: (row) => {
        const index =
          store.pastHistoryState.value?.findIndex(
            (r) => r.disease === row.disease
          ) ?? 0;

        return (
          <textarea
            rows={1}
            value={row.notes}
            onChange={(e) =>
              store.updateField(index, "notes", e.target.value)
            }
            className="border rounded px-2 py-1 w-48"
          />
        );
      },
    },
  ], [store]);

  return (
    <PastHistoryContext.Provider value={store}>
      {/* Header with Title + Save Button */}
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="Past History"
            variant="active"
            icon={History}
          />
        </AdminTitleGroup>

        <SaveButton
          text="Save"
          type="button"
          loading={false}
          disabled={false}
        />
      </AdminPageHeaderBar>

      <AdminDataTableContainer>
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => store.pastHistoryState.isInit}
              isLoading={() => store.pastHistoryState.isLoading}
              isError={() => store.pastHistoryState.isError}
              isLoaded={() => store.pastHistoryState.isLoaded}
              getError={() => store.pastHistoryState.error as Error}
              getData={() => store.pastHistoryState.value ?? []}
              errorRenderFn={(err) => (
                <span className="text-red-600">
                  {err?.message ?? "Error"}
                </span>
              )}
              loadingRenderFn={() => <span>Loading...</span>}
              emptyRenderFn={() => <span>No past history</span>}
            />
          )}
        </Observer>
      </AdminDataTableContainer>
    </PastHistoryContext.Provider>
  );
}
