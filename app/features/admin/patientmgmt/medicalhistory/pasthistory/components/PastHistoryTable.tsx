import React from "react";
import { PastHistoryRow } from "./PastHistoryRow";

interface Disease {
  id: number;
  name: string;
  status: boolean;
  since: string;
  notes: string;
}

interface PastHistoryTableProps {
  diseases: Disease[];
  onUpdate: (id: number, field: string, value: any) => void;
}

export function PastHistoryTable({ diseases, onUpdate }: PastHistoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-white">
            <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Disease
            </th>
            <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider w-36">
              Status
            </th>
            <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider w-48">
              Since
            </th>
            <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Notes
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {diseases.map((disease) => (
            <PastHistoryRow
              key={disease.id}
              disease={disease}
              onUpdate={onUpdate}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}