import React, { useState } from "react";
import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { Input } from "@/ui/components/input";
import { UploadCloud, Plus, Trash2 } from "lucide-react";

const UploadFilePage: React.FC = () => {
  const [rows, setRows] = useState<
    { id: number; reportType: string; files: File[] }[]
  >([{ id: 1, reportType: "", files: [] }]);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { id: Date.now(), reportType: "", files: [] },
    ]);
  };

  const handleRemoveRow = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReportTypeChange = (id: number, value: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, reportType: value } : row
      )
    );
  };

  const handleFileChange = (id: number, files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files);
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, files: fileArray } : row
      )
    );
  };

  const handleUploadClick = () => {
    console.log("Uploading data:", rows);
    alert("Files uploaded successfully (mock)!");
    // ✅ Replace with actual upload logic (e.g., API call or file dialog)
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* ✅ Top Bar */}
      <div className="flex items-center justify-between p-4 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-gray-800">
          Upload Report
        </h1>
        <Button
          onClick={handleUploadClick}
          variant="default"
          className="flex items-center gap-2"
        >
          <UploadCloud className="h-4 w-4" />
          Upload All
        </Button>
      </div>

      {/* ✅ Table Section */}
      <div className="p-6">
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">
            Report Upload Table
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 divide-y divide-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Report Type</th>
                  <th className="px-3 py-2 text-left">Upload File(s)</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id} className="border-b border-gray-200">
                    <td className="px-3 py-2">{index + 1}</td>

                    {/* Report Type */}
                    <td className="px-3 py-2">
                      <select
                        value={row.reportType}
                        onChange={(e) =>
                          handleReportTypeChange(row.id, e.target.value)
                        }
                        className="border border-gray-300 rounded-md px-2 py-1 w-full"
                      >
                        <option value="">Select Type</option>
                        <option value="test">Test Report</option>
                        <option value="scan">Scan Report</option>
                      </select>
                    </td>

                    {/* File Upload */}
                    <td className="px-3 py-2">
                      <Input
                        type="file"
                        multiple
                        onChange={(e) =>
                          handleFileChange(row.id, e.target.files)
                        }
                        className="w-full"
                      />
                      {row.files.length > 0 && (
                        <ul className="mt-1 text-sm text-gray-600">
                          {row.files.map((file) => (
                            <li key={file.name}>• {file.name}</li>
                          ))}
                        </ul>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-2 text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveRow(row.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Button */}
          <div className="mt-4">
            <Button
              type="button"
              onClick={handleAddRow}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Row
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default UploadFilePage;
