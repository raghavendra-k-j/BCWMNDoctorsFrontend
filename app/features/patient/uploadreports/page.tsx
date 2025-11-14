import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { observer } from "mobx-react-lite";

import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { Breadcrumb,BreadcrumbList,BreadcrumbItem,BreadcrumbLink,BreadcrumbPage,BreadcrumbSeparator, } from "@/ui/components/breadcrumb";
import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { Input } from "@/ui/components/input";
import { UploadCloud, Plus, Trash2 } from "lucide-react";

import { getAllAppointments } from "@/domain/patients/appointments/services/appointment_service";

const UploadFilePageInner: React.FC = observer(() => {
  const store = React.useContext(UploadFileContext)!;
  const { id } = useParams<{ id: string }>();

  // Load appointment
  useEffect(() => {
    if (id) {
      getAllAppointments().then((data) => {
        const found = data.find((a) => a.id === Number(id));
        store.setAppointment(found || null);
      });
    }
  }, [id]);

  const handleUploadClick = () => {
    console.log("Uploading data:", store.rows, "for appointment:", store.appointment);
    alert(`Files uploaded for Dr. ${store.appointment?.doctor || "N/A"} (mock)`);
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      <Breadcrumb className="p-4">
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/patient/appointments">Appointments</BreadcrumbLink>
    </BreadcrumbItem>

    <BreadcrumbSeparator />

    <BreadcrumbItem>
      <BreadcrumbPage>Upload Report</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>


      {/* Appointment Info */}
      {store.appointment && (
        <div className="p-4">
          <Card className="p-4 bg-white">
            <div className="flex flex-wrap gap-6 text-gray-700">
              <p><strong>Doctor:</strong> {store.appointment.doctor}</p>
              <p><strong>Date:</strong> {store.appointment.date}</p>
              <p><strong>Time:</strong> {store.appointment.time}</p>
            </div>
          </Card>
        </div>
      )}

      {/* File Upload Table */}
      <div className="p-6">
        <Card className="p-4">
          <div className="flex items-center justify-between  ">
          <h3 className="text-lg font-semibold mb-4">Report Upload Table</h3>
          <Button
          onClick={handleUploadClick}
          variant="default"
          className="flex items-center gap-2"
        >
          <UploadCloud className="h-4 w-4" />
          Upload All
        </Button>
        </div>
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
                {store.rows.map((row, index) => (
                  <tr key={row.id} className="border-b border-gray-200">
                    <td className="px-3 py-2">{index + 1}</td>

                    {/* Report Type */}
                    <td className="px-3 py-2">
                      <select
                        value={row.reportType}
                        onChange={(e) =>
                          store.setReportType(row.id, e.target.value)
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
                          store.setRowFiles(
                            row.id,
                            e.target.files ? Array.from(e.target.files) : []
                          )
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

                    {/* Remove Row */}
                    <td className="px-3 py-2 text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => store.removeRow(row.id)}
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

          {/* Add Row — UI remains EXACTLY THE SAME */}
          <div className="mt-4">
            <Button
              type="button"
              onClick={() => store.addRow()}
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
});

const UploadFilePage: React.FC = () => {
  const storeRef = React.useRef<UploadFileStore | null>(null);
  if (!storeRef.current) storeRef.current = new UploadFileStore();

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;
