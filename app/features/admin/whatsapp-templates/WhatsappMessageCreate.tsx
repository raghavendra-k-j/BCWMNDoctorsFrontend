// features/admin/whatsapp-templates/WhatsappMessageCreate.tsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import {
  WhatsappUseCases,
  WhatsappStatuses,
  type WhatsappTemplate,
} from "@/domain/whatsapp/models/whatsapp-model";
import { createWhatsappTemplate } from "@/domain/whatsapp/services/whatsapp-create-edit-service";

interface FormErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

export default function WhatsappMessageCreate() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<WhatsappTemplate>({
    useCase: "",
    status: "",
    message: "",
    customVariables: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [touched, setTouched] = useState({
    useCase: false,
    status: false,
    message: false,
  });

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value.trim()) return "Message is required";
        if (value.trim().length < 5)
          return "Message must be at least 5 characters";
        return "";
      default:
        return "";
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      useCase: validateField("useCase", formData.useCase),
      status: validateField("status", formData.status),
      message: validateField("message", formData.message),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some((e) => e);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    if ((touched as any)[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setTouched((p) => ({ ...p, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ useCase: true, status: true, message: true });
    if (!validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    setIsLoading(true);
    try {
      await createWhatsappTemplate(formData);
      toast.success("WhatsApp message template created");
      navigate("/notification-settings/whatsapp/templates");
    } catch (err: any) {
      toast.error(err.message || "Failed to create template");
    } finally {
      setIsLoading(false);
    }
  };

  const previewTemplate = () => {
    setTouched({ useCase: true, status: true, message: true });
    if (!validateForm()) {
      toast.error("Please fix validation errors before previewing");
      return;
    }
    setIsPreviewOpen(true);
  };

  const closePreview = () => setIsPreviewOpen(false);

  return (
    <>
      <form onSubmit={handleSubmit} className="h-full flex flex-col w-full">
        <AdminHeaderContainer>
          <AdminPageTitle title="New WhatsApp Template" />
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={previewTemplate}
              disabled={isLoading}
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <SaveButton
              text={isLoading ? "Saving..." : "Save"}
              type="submit"
              loading={isLoading}
              disabled={isLoading}
            />
          </div>
        </AdminHeaderContainer>

        <AdminScrollableContainer className="flex-1 p-6">
          <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Use Case */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Use Case <span className="text-destructive">*</span>
                </label>
                <select
                  name="useCase"
                  value={formData.useCase}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select use case</option>
                  {WhatsappUseCases.map((uc) => (
                    <option key={uc.value} value={uc.value}>
                      {uc.label}
                    </option>
                  ))}
                </select>
                {errors.useCase && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.useCase}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Status <span className="text-destructive">*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select status</option>
                  {WhatsappStatuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.status}
                  </p>
                )}
              </div>
            </div>

            {/* Variables */}
            <div>
              <label className="block text-sm font-medium mb-2">Variables</label>
              <Input
                name="customVariables"
                value={formData.customVariables || ""}
                onChange={handleChange}
                placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                className="w-full"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Example: {"{{patient_name}}, {{appointment_date}}"}
              </p>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Message <span className="text-destructive">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter WhatsApp message"
                className="w-full h-40 border border-input rounded-md px-3 py-2 text-sm resize-vertical"
              />
              {errors.message && (
                <p className="text-sm text-destructive mt-1">
                  {errors.message}
                </p>
              )}
            </div>
          </div>
        </AdminScrollableContainer>
      </form>

      {/* Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
            <h2 className="text-lg font-semibold mb-3">WhatsApp Preview</h2>
            <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
              {formData.message}
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={closePreview} variant="outline">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
