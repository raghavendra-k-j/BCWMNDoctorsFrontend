// features/admin/email-templates/EmailTemplateCreate.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { RichTextEditor } from "@/ui/components/html-editor/RichTextEditor";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Mail, Eye, X } from "lucide-react";
import { toast } from "sonner";

interface FormErrors {
  name?: string;
  subject?: string;
  useCase?: string;
  status?: string;
  body?: string;
}

export default function EmailTemplateCreate() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
    useCase: "",
    status: "",
    customVariables: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [touched, setTouched] = useState({
    name: false,
    subject: false,
    useCase: false,
    status: false,
    body: false,
  });

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Template name is required";
        if (value.trim().length < 2) return "Template name must be at least 2 characters";
        if (value.trim().length > 100) return "Template name must be less than 100 characters";
        return "";
      
      case "subject":
        if (!value.trim()) return "Subject is required";
        if (value.trim().length < 5) return "Subject must be at least 5 characters";
        if (value.trim().length > 200) return "Subject must be less than 200 characters";
        return "";
      
      case "useCase":
        if (!value) return "Use case is required";
        return "";
      
      case "status":
        if (!value) return "Status is required";
        return "";
      
      case "body":
        if (!value.trim()) return "Email body is required";
        if (value.trim().length < 10) return "Email body must be at least 10 characters";
        return "";
      
      default:
        return "";
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      name: validateField("name", formData.name),
      subject: validateField("subject", formData.subject),
      useCase: validateField("useCase", formData.useCase),
      status: validateField("status", formData.status),
      body: validateField("body", formData.body),
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate field on change if it's been touched
    if (touched[name as keyof typeof touched]) {
      setErrors(prev => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setErrors(prev => ({
      ...prev,
      [name]: validateField(name, value)
    }));
  };

  const handleBodyChange = (html: string) => {
    setFormData((prev) => ({ ...prev, body: html }));
    
    // Validate body if it's been touched
    if (touched.body) {
      setErrors(prev => ({
        ...prev,
        body: validateField("body", html)
      }));
    }
  };

  const handleBodyBlur = () => {
    setTouched(prev => ({ ...prev, body: true }));
    setErrors(prev => ({
      ...prev,
      body: validateField("body", formData.body)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      name: true,
      subject: true,
      useCase: true,
      status: true,
      body: true,
    });

    // Validate all fields
    if (!validateForm()) {
      toast.error("Please fix the validation errors before submitting");
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch("/api/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          subject: formData.subject.trim(),
          customVariables: formData.customVariables.trim(),
        }),
      });

      if (response.ok) {
        toast.success("Email template created successfully");
        navigate("/admin/email-templates");
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to create template");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const previewTemplate = () => {
    // Validate form for preview
    setTouched({
      name: true,
      subject: true,
      useCase: true,
      status: true,
      body: true,
    });

    if (!validateForm()) {
      toast.error("Please fix the validation errors before previewing");
      return;
    }

    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
  };

  const getSelectedUseCaseLabel = () => {
    return EmailTemplateUseCase.list.find(uc => uc.value === formData.useCase)?.label || "Not specified";
  };

  const getSelectedStatusLabel = () => {
    return EmailTemplateStatus.list.find(s => s.value === formData.status)?.label || "Not specified";
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="h-full flex flex-col">
        <AdminHeaderContainer>
          <AdminPageTitle title="New Email Template" icon={Mail} />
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
            {/* Template Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Template Name <span className="text-destructive">*</span>
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter template name"
                required
                className="w-full"
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1">{errors.name}</p>
              )}
            </div>

            {/* USE CASE + STATUS */}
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
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  required
                >
                  <option value="">Select use case</option>
                  {EmailTemplateUseCase.list.map((uc) => (
                    <option key={uc.value} value={uc.value}>
                      {uc.label}
                    </option>
                  ))}
                </select>
                {errors.useCase && (
                  <p className="text-sm text-destructive mt-1">{errors.useCase}</p>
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
                  className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  required
                >
                  <option value="">Select status</option>
                  {EmailTemplateStatus.list.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="text-sm text-destructive mt-1">{errors.status}</p>
                )}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Subject <span className="text-destructive">*</span>
              </label>
              <Input
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter the subject for the email template"
                required
                className="w-full"
              />
              {errors.subject && (
                <p className="text-sm text-destructive mt-1">{errors.subject}</p>
              )}
            </div>

            {/* Custom Variables */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Variables
              </label>
              <Input
                name="customVariables"
                value={formData.customVariables}
                onChange={handleChange}
                placeholder="Enter custom variables (comma-separated)"
                className="w-full"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Enter variables like {"{{name}}"}, {"{{email}}"} separated by commas
              </p>
            </div>

            {/* Body (Rich Text Editor) */}
            <div className="w-full">
              <label className="block text-sm font-medium mb-2">
                Body (HTML) <span className="text-destructive">*</span>
              </label>
              <div className="w-full" onBlur={handleBodyBlur}>
                <RichTextEditor
                  content={formData.body}
                  onChange={handleBodyChange}
                />
              </div>
              {errors.body && (
                <p className="text-sm text-destructive mt-1">{errors.body}</p>
              )}
            </div>
          </div>
        </AdminScrollableContainer>
      </form>

      {/* Simple Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Email Preview
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={closePreview}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Email Preview */}
                <div className="lg:col-span-2">
                  <div className="border rounded-lg bg-white shadow-sm">
                    {/* Email Header */}
                    <div className="border-b p-4 bg-gray-50">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">C</span>
                          </div>
                          
                        </div>
                        <div className="text-xs text-muted-foreground text-right">
                          {new Date().toLocaleDateString()}
                        </div>
                      </div>
                      
                      
                      
                      <div className="font-semibold text-lg mt-2">
                        {formData.subject || "No subject provided"}
                      </div>
                    </div>

                    {/* Email Body */}
                    <div className="p-6 min-h-[300px]">
                      {formData.body ? (
                        <div 
                          className="prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: formData.body }}
                        />
                      ) : (
                        <div className="text-center text-muted-foreground py-12">
                          <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No email content to preview</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Template Details */}
                
              </div>
            </div>

            {/* Footer */}
            <div className="border-t p-4 flex justify-end">
              <Button onClick={closePreview}>
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}