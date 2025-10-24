import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableEmpty,
  TableLoading,
} from "@/ui/components/table/table";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/ui/components/pagination/pagination";

import { Button } from "@/ui/components/button";
import { PencilIcon, TrashIcon, PlusIcon, EyeIcon, XIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/ui/components/dialog";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";

export interface EmailTemplate {
  id: string;
  useCase: string;
  subject: string;
  body: string;
  status: "Active" | "Inactive";
  createdBy: string;
  modifiedOn: string;
}

const mockTemplates: EmailTemplate[] = [
  {
    id: "1",
    useCase: "Registration",
    subject: "Welcome to Platform",
    body: "<p>Hi {{user_name}}, welcome to our platform!</p><p>We're excited to have you onboard.</p>",
    status: "Active",
    createdBy: "Admin",
    modifiedOn: "2025-10-12",
  },
  {
    id: "2",
    useCase: "Appointment",
    subject: "Appointment Confirmed",
    body: "<p>Your appointment is confirmed for {{date}} at {{time}}.</p><p>Location: {{location}}</p>",
    status: "Active",
    createdBy: "Admin",
    modifiedOn: "2025-10-11",
  },
  {
    id: "3",
    useCase: "Password Reset",
    subject: "Reset Your Password",
    body: "<p>Click here to reset your password: {{reset_link}}</p><p>This link will expire in 24 hours.</p>",
    status: "Inactive",
    createdBy: "Admin",
    modifiedOn: "2025-10-10",
  },
];

const useCaseOptions = [
  "Registration",
  "Appointment",
  "Password Reset",
  "Order Confirmation",
  "Payment Receipt",
  "Newsletter",
  "Support Response",
  "Account Verification"
];

const placeholderOptions = [
  "{{user_name}}",
  "{{date}}",
  "{{time}}",
  "{{location}}",
  "{{reset_link}}",
  "{{order_number}}",
  "{{amount}}",
  "{{verification_link}}"
];

export default function EmailTemplateList() {
  const [templates, setTemplates] = useState<EmailTemplate[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [formData, setFormData] = useState({
    useCase: "",
    subject: "",
    body: "",
    status: "Active" as "Active" | "Inactive"
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setTemplates(mockTemplates);
      setLoading(false);
    }, 1000);
  }, []);

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setFormData({
      useCase: "",
      subject: "",
      body: "",
      status: "Active"
    });
    setErrors({});
    setShowTemplateForm(true);
  };

  const handleEditTemplate = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setFormData({
      useCase: template.useCase,
      subject: template.subject,
      body: template.body,
      status: template.status
    });
    setErrors({});
    setShowTemplateForm(true);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.useCase.trim()) {
      newErrors.useCase = "Use case is required";
    } else if (templates?.some(t => 
      t.useCase === formData.useCase && 
      (!editingTemplate || t.id !== editingTemplate.id)
    )) {
      newErrors.useCase = "Template for this use case already exists";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }

    if (!formData.body.trim()) {
      newErrors.body = "Body is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveTemplate = () => {
    if (!validateForm()) return;

    const templateData = {
      id: editingTemplate?.id || `temp-${Date.now()}`,
      useCase: formData.useCase,
      subject: formData.subject,
      body: formData.body,
      status: formData.status,
      createdBy: "Admin",
      modifiedOn: new Date().toISOString().split('T')[0]
    };

    if (editingTemplate) {
      // Update existing template
      setTemplates(prev => 
        prev?.map(t => t.id === editingTemplate.id ? templateData : t) || []
      );
    } else {
      // Add new template
      setTemplates(prev => [...(prev || []), templateData]);
    }

    setShowTemplateForm(false);
    setFormData({ useCase: "", subject: "", body: "", status: "Active" });
    setEditingTemplate(null);
  };

  const handlePreview = (template?: EmailTemplate) => {
    if (template) {
      setFormData({
        useCase: template.useCase,
        subject: template.subject,
        body: template.body,
        status: template.status
      });
    }
    setShowPreview(true);
  };

  const renderPreviewContent = () => {
    // Replace placeholders with sample data
    let previewContent = formData.body;
    
    const sampleData: Record<string, string> = {
      "{{user_name}}": "John Doe",
      "{{date}}": "13-Oct-2025",
      "{{time}}": "2:30 PM",
      "{{location}}": "Main Office",
      "{{reset_link}}": "https://example.com/reset-password?token=abc123",
      "{{order_number}}": "ORD-12345",
      "{{amount}}": "$99.99",
      "{{verification_link}}": "https://example.com/verify?token=xyz789"
    };

    Object.entries(sampleData).forEach(([placeholder, value]) => {
      previewContent = previewContent.replace(new RegExp(placeholder, 'g'), value);
    });

    return { __html: previewContent };
  };

  // Mobile Card View Component
  const MobileCardView = ({ templates }: { templates: EmailTemplate[] }) => (
    <div className="space-y-2 p-4 md:hidden ">
      {templates.map((template) => (
        <div
          key={template.id}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3 transition-all hover:shadow-md"
        >
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 text-lg truncate">
                {template.useCase}
              </h3>
              <p className="text-slate-600 text-sm mt-1 line-clamp-2">
                {template.subject}
              </p>
            </div>
            <span
              className={`ml-2 inline-flex px-2.5 py-0.5 text-xs font-medium rounded-full shrink-0 ${
                template.status === "Active"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {template.status}
            </span>
          </div>

          {/* Metadata */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>By {template.createdBy}</span>
            <span>Modified: {template.modifiedOn}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between pt-2 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-600 hover:text-slate-800 hover:bg-slate-100"
              title="Preview Template"
              onClick={() => handlePreview(template)}
            >
              <EyeIcon className="w-4 h-4" />
              <span className="ml-1 text-xs">Preview</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-600 hover:text-slate-800 hover:bg-slate-100"
              title="Edit Template"
              onClick={() => handleEditTemplate(template)}
            >
              <PencilIcon className="w-4 h-4" />
              <span className="ml-1 text-xs">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              title="Delete Template"
            >
              <TrashIcon className="w-4 h-4" />
              <span className="ml-1 text-xs">Delete</span>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full bg-gradient-to-br from-slate-50 to-slate-100 sm:px-20">
      <div className="bg-white rounded-3xl shadow-2xl w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-5 border-b flex justify-between items-center bg-primary-600">
          <h2 className="text-2xl text-white font-semibold">Email Templates</h2>
          <Button 
            className="bg-primary-600 text-white hover:bg-primary-700"
            onClick={handleAddTemplate}
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add New Template
          </Button>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-2 text-slate-600">Loading templates...</p>
            </div>
          ) : templates && templates.length > 0 ? (
            <MobileCardView templates={templates} />
          ) : (
            <div className="p-8 text-center">
              <div className="text-slate-400 mb-2">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">No Templates Found</h3>
              <p className="text-slate-600 mb-4">You haven't added any email templates yet.</p>
              <Button onClick={handleAddTemplate}>
                <PlusIcon className="w-4 h-4 mr-2" />
                Create Your First Template
              </Button>
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100">
              <TableRow>
                <TableHead className="text-gray-700">Use Case</TableHead>
                <TableHead className="text-gray-700">Subject</TableHead>
                <TableHead className="text-gray-700">Status</TableHead>
                <TableHead className="text-gray-700">Created By</TableHead>
                <TableHead className="text-gray-700">Modified On</TableHead>
                <TableHead className="text-right text-gray-700">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableLoading colSpan={6} />
              ) : templates && templates.length > 0 ? (
                templates.map((template) => (
                  <TableRow
                    key={template.id}
                    className="transition hover:bg-slate-50"
                  >
                    <TableCell className="font-medium">{template.useCase}</TableCell>
                    <TableCell>{template.subject}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                          template.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {template.status}
                      </span>
                    </TableCell>
                    <TableCell>{template.createdBy}</TableCell>
                    <TableCell>{template.modifiedOn}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="hover:border-blue-500"
                        title="Preview Template"
                        onClick={() => handlePreview(template)}
                      >
                        <EyeIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="hover:border-yellow-500"
                        title="Edit Template"
                        onClick={() => handleEditTemplate(template)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        title="Delete Template"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableEmpty
                  colSpan={6}
                  message="No Templates Found"
                  description="You haven't added any email templates yet."
                />
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t bg-slate-50">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink isActive href="#">
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">2</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>

      {/* Add/Edit Template Dialog */}
      <Dialog open={showTemplateForm} onOpenChange={setShowTemplateForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? "Edit Email Template" : "Add New Email Template"}
            </DialogTitle>
            <DialogDescription>
              {editingTemplate 
                ? "Update your email template below." 
                : "Create a new email template for your notifications."
              }
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Use Case */}
            <div className="space-y-2">
              <Label htmlFor="useCase">Use Case *</Label>
              <Select 
                value={formData.useCase} 
                onValueChange={(value) => handleInputChange("useCase", value)}
              >
                <SelectTrigger className={errors.useCase ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select a use case" />
                </SelectTrigger>
                <SelectContent>
                  {useCaseOptions.map(option => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.useCase && (
                <p className="text-red-500 text-sm">{errors.useCase}</p>
              )}
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => handleInputChange("subject", e.target.value)}
                className={errors.subject ? "border-red-500" : ""}
                placeholder="Enter email subject"
              />
              {errors.subject && (
                <p className="text-red-500 text-sm">{errors.subject}</p>
              )}
            </div>

            {/* Body */}
            <div className="space-y-3">
              <Label htmlFor="body">Body (HTML) *</Label>
              <textarea
                id="body"
                value={formData.body}
                onChange={(e) => handleInputChange("body", e.target.value)}
                className={`w-full h-64 p-3 border rounded-md font-mono text-sm ${
                  errors.body ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter email body with HTML support. You can use placeholders like {{user_name}}, {{date}}, etc."
              />
              {errors.body && (
                <p className="text-red-500 text-sm">{errors.body}</p>
              )}
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value: "Active" | "Inactive") => handleInputChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => handlePreview()}
                disabled={!formData.body.trim()}
              >
                <EyeIcon className="w-4 h-4 mr-2" />
                Preview Email
              </Button>
              <Button
                onClick={handleSaveTemplate}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {editingTemplate ? "Update Template" : "Save Template"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
            <DialogDescription>
              This is how your email will look with sample data
            </DialogDescription>
          </DialogHeader>

          <div className="border rounded-lg p-6 bg-white">
            <div className="border-b pb-4 mb-4">
              <div className="text-sm text-gray-600">Subject:</div>
              <div className="font-semibold text-lg">{formData.subject}</div>
            </div>
            
            <div 
              className="prose max-w-none email-preview"
              dangerouslySetInnerHTML={renderPreviewContent()}
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setShowPreview(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}