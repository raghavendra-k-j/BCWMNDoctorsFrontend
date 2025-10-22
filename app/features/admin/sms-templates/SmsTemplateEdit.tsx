import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/ui/components/button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { SmsUseCases, SmsStatuses } from "@/domain/sms/models/sms-model";
import { getSmsTemplate, updateSmsTemplate } from "@/domain/sms/services/sms-create-edit-service";

export default function SmsMessageEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    useCase: "",
    status: "",
    message: "",
    variables: "",
  });

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getSmsTemplate(id!);
        setFormData({
          useCase: data.useCase || "",
          status: data.status || "",
          message: data.message || "",
          variables: data.variables || "",
        });
      } catch {
        toast.error("Failed to load SMS template");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSmsTemplate(id!, formData);
      toast.success("SMS message template updated");
      navigate("/notification-settings/sms/templates");
    } catch {
      toast.error("Failed to update template");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <>
      <form onSubmit={handleSubmit} className="h-full flex flex-col w-full">
        <AdminHeaderContainer>
          <AdminPageTitle title="Edit SMS Template" />
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={() => setIsPreviewOpen(true)} disabled={isSaving}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <SaveButton text={isSaving ? "Saving..." : "Save"} type="submit" loading={isSaving} disabled={isSaving} />
          </div>
        </AdminHeaderContainer>

        <AdminScrollableContainer className="flex-1 p-6">
          <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Use Case */}
              <div>
                <label className="block text-sm font-medium mb-2">Use Case</label>
                <select
                  name="useCase"
                  value={formData.useCase}
                  onChange={handleChange}
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select use case</option>
                  {SmsUseCases.map((uc) => (
                    <option key={uc.value} value={uc.value}>
                      {uc.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select status</option>
                  {SmsStatuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Variables */}
            <div>
              <label className="block text-sm font-medium mb-2">Variables</label>
              <input
                type="text"
                name="variables"
                value={formData.variables}
                onChange={handleChange}
                placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                className="w-full border border-input rounded-md px-3 py-2 text-sm"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Example: {"{{name}}"}, {"{{appointment_date}}"}
              </p>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Enter SMS message"
                className="w-full h-40 border border-input rounded-md px-3 py-2 text-sm resize-vertical"
              />
            </div>
          </div>
        </AdminScrollableContainer>
      </form>

      {/* Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
            <h2 className="text-lg font-semibold mb-3">SMS Preview</h2>
            <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
              {formData.message}
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setIsPreviewOpen(false)} variant="outline">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
