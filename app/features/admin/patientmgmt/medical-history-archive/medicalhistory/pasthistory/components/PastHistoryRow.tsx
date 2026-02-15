import React from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { cn } from "@/ui/utils/cn";

interface Disease {
  id: number;
  name: string;
  status: boolean;
  since: string;
  notes: string;
}

interface PastHistoryRowProps {
  disease: Disease;
  onUpdate: (id: number, field: string, value: any) => void;
}

export function PastHistoryRow({ disease, onUpdate }: PastHistoryRowProps) {
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      {/* Disease Name */}
      <td className="px-6 py-4">
        <span className="text-sm font-medium text-gray-900">{disease.name}</span>
      </td>

      {/* Status Toggle */}
      <td className="px-6 py-4">
        <Button
          onClick={() => onUpdate(disease.id, "status", !disease.status)}
          variant="outline"
          size="sm"
          className={cn(
            "min-w-[70px] text-sm font-medium",
            !disease.status 
              ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200" 
              : "bg-white text-gray-900 border-gray-300 hover:bg-gray-50"
          )}
        >
          {disease.status ? "Yes" : "No"}
        </Button>
      </td>

      {/* Since Date */}
      <td className="px-6 py-4">
        <Input
          type="text"
          placeholder="e.g. 2020"
          value={disease.since}
          onChange={(e) => onUpdate(disease.id, "since", e.target.value)}
          className="text-sm h-9 border-gray-300 text-gray-500 placeholder:text-gray-400"
          disabled={!disease.status}
        />
      </td>

      {/* Notes */}
      <td className="px-6 py-4">
        <Input
          type="text"
          placeholder="Notes..."
          value={disease.notes}
          onChange={(e) => onUpdate(disease.id, "notes", e.target.value)}
          className="text-sm h-9 border-gray-300 text-gray-500 placeholder:text-gray-400"
          disabled={!disease.status}
        />
      </td>
    </tr>
  );
}