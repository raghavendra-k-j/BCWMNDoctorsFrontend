'use client';

import { useMemo, useState } from 'react';
import { Observer } from 'mobx-react-lite';

import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle
} from '@/features/shared/components/card/detail-panel-card';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { DataTable, type ColumnDef } from '@/features/shared/components/datatable';
import { Button } from '@/ui/components/button';

type PastHistoryRow = {
  disease: string;
  status: 'Yes' | 'No';
  since: string;
  notes: string;
};

const INITIAL_DATA: PastHistoryRow[] = [
  { disease: 'Diabetes', status: 'No', since: '2025', notes: 'fefrfrtr' },
  { disease: 'Hypertension', status: 'No', since: '', notes: '' },
  { disease: 'Thyroid Dysfunction', status: 'No', since: '', notes: '' },
  { disease: 'Migraine', status: 'No', since: '', notes: '' },
  { disease: 'Cardiac', status: 'No', since: '', notes: '' },
  { disease: 'Epilepsy', status: 'No', since: '', notes: '' },
  { disease: 'Asthma', status: 'No', since: '', notes: '' },
  { disease: 'TB', status: 'No', since: '', notes: '' },
  { disease: 'Blood Transfusion', status: 'No', since: '', notes: '' }
];

export default function PastHistorySection() {
  const [data, setData] = useState<PastHistoryRow[]>(INITIAL_DATA);
  const [viewMore, setViewMore] = useState<{
    title: string;
    content: string;
    disease: string;
  } | null>(null);

  const updateField = (
    index: number,
    field: keyof PastHistoryRow,
    value: string
  ) => {
    const updated = [...data];
    updated[index][field] = value as never;
    setData(updated);
  };

  const truncate = (text: string, max = 18) => {
    if (!text) return '-';
    if (text.length <= max) return text;
    return { short: text.slice(0, max), full: text };
  };

  const renderTruncated = (
    value: string,
    title: string,
    disease: string
  ) => {
    const t = truncate(value);
    if (typeof t === 'string') return t;

    return (
      <span>
        {t.short}
        <span
          className="ml-1 cursor-pointer text-blue-600 hover:text-blue-800 text-sm font-medium"
          onClick={(e) => {
            e.stopPropagation();
            setViewMore({
              title,
              content: t.full,
              disease
            });
          }}
        >
          ...
        </span>
      </span>
    );
  };

  const columns = useMemo<ColumnDef<PastHistoryRow>[]>(
    () => [
      {
        id: 'disease',
        headerRenderFn: () => 'Disease',
        cellRenderFn: (row) => (
          <span className="font-medium text-gray-800">{row.disease}</span>
        )
      },
      {
        id: 'status',
        headerRenderFn: () => 'Status',
        cellRenderFn: (row) => {
          const index = data.findIndex((r) => r.disease === row.disease);
          const safeIndex = index === -1 ? 0 : index;
          return (
            <select
              value={row.status}
              onChange={(e) =>
                updateField(safeIndex, 'status', e.target.value)
              }
              className="border rounded px-3 py-1 text-sm focus:ring-1 focus:ring-orange-400"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          );
        }
      },
      {
        id: 'since',
        headerRenderFn: () => 'Since',
        cellRenderFn: (row) => {
          const index = data.findIndex((r) => r.disease === row.disease);
          const safeIndex = index === -1 ? 0 : index;
          return (
            <input
              type="text"
              disabled={row.status === 'No'}
              value={row.since}
              placeholder="e.g. 2020"
              onChange={(e) =>
                updateField(safeIndex, 'since', e.target.value)
              }
              className="border rounded px-3 py-1 text-sm w-28 disabled:bg-gray-100"
            />
          );
        }
      },
      {
        id: 'notes',
        headerRenderFn: () => 'Notes',
        cellRenderFn: (row) =>
          row.status === 'No'
            ? '-'
            : renderTruncated(row.notes, 'Notes', row.disease)
      }
    ],
    [data]
  );

  return (
    <div className='flex'>
      
      <div className='w-[260px]'>side navigation menu</div>

        <AdminDataTableContainer>
          <Observer>
            {() => (
                <DataTable
                  columns={columns}
                  isInit={() => false}
                  isLoading={() => false}
                  isError={() => false}
                  isLoaded={() => true}
                  getError={() => new Error('')}
                  getData={() => data}
                  errorRenderFn={(error) => (
                    <div className="p-4 text-red-600">{error.message || 'Error'}</div>
                  )}
                  emptyRenderFn={() => (
                    <div className="p-4 text-gray-500">No past history</div>
                  )}
                />
            )}
          </Observer>
        </AdminDataTableContainer>
     

      {/* View More Modal */}
      {viewMore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[480px] max-h-[600px] overflow-auto">
            <h2 className="text-lg font-semibold border-b pb-3 mb-4">
              {viewMore.title} – {viewMore.disease}
            </h2>

            <div className="bg-gray-50 rounded-lg p-4 whitespace-pre-wrap text-gray-800">
              {viewMore.content}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setViewMore(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
        
      )}
      
    </div>
  );
}
