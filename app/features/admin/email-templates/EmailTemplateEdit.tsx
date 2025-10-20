// features/admin/email-templates/EmailTemplateEdit.tsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/ui/components/card";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Button } from "@/ui/components/button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { RichTextEditor } from "@/ui/components/html-editor/RichTextEditor";

export default function EmailTemplateEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
    useCase: "",
    status: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTemplate() {
      try {
        const res = await fetch(`/api/email-templates/${id}`);
        if (!res.ok) throw new Error("Failed to fetch template");
        const data = await res.json();
        setFormData({
          name: data.name || "",
          subject: data.subject || "",
          body: data.body || "",
          useCase: data.useCase || "",
          status: data.status || "",
        });
      } catch (err) {
        console.error("Error loading template:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTemplate();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBodyChange = (html: string) => {
    setFormData((prev) => ({ ...prev, body: html }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/email-templates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        navigate("/admin/email-templates");
      } else {
        alert("Failed to update template");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <AdminScrollableContainer>


      <Card className="max-w-3xl mx-auto mt-4">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Template Name */}
            <div>
              <Label htmlFor="name">Template Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Subject */}
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            {/* Use Case */}
            <div>
              <Label htmlFor="useCase">Use Case</Label>
              <select
                id="useCase"
                name="useCase"
                value={formData.useCase}
                onChange={handleChange}
                className="border rounded-md p-2 w-full"
                required
              >
                <option value="">Select Use Case</option>
                {EmailTemplateUseCase.list.map((uc) => (
                  <option key={uc.value} value={uc.value}>
                    {uc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="border rounded-md p-2 w-full"
                required
              >
                <option value="">Select Status</option>
                {EmailTemplateStatus.list.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Body (Rich Text Editor) */}
            <div>
              <Label>Body (HTML)</Label>
              <RichTextEditor
                content={formData.body}
                onChange={handleBodyChange}
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/email-templates")}
              >
                Cancel
              </Button>
              <Button type="submit">Update Template</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminScrollableContainer>
  );
}
