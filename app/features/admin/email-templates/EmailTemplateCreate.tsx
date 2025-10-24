import React from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Mail, Eye } from "lucide-react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { RichTextEditor } from "@/ui/components/html-editor/RichTextEditor";
import { EmailTemplateCreateContext } from "./emailtemplatecreate_context";
import { EmailTemplateCreateStore } from "./emailtemplatecreate_store";

export default function EmailTemplateCreate() {
  const navigate = useNavigate();
  const store = new EmailTemplateCreateStore();

  return (
    <EmailTemplateCreateContext.Provider value={store}>
      <Observer>
        {() => (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const success = await store.save();
                if (success) navigate("/admin/email-templates");
              }}
              className="h-full flex flex-col w-full"
            >
              <AdminHeaderContainer>
                <AdminPageTitle title="New Email Template" icon={Mail} />
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => store.previewTemplate()}
                    disabled={store.isLoading}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <SaveButton
                    text={store.isLoading ? "Saving..." : "Save"}
                    type="submit"
                    loading={store.isLoading}
                    disabled={store.isLoading}
                  />
                </div>
              </AdminHeaderContainer>

              <AdminScrollableContainer className="flex-1 p-6">
                <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
                  {/* Use Case + Status */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Use Case */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Use Case <span className="text-destructive">*</span>
                      </label>
                      <select
                        name="useCase"
                        value={store.useCase}
                        onChange={(e) =>
                          store.setField("useCase", e.target.value)
                        }
                        onBlur={(e) =>
                          store.blurField("useCase", e.target.value)
                        }
                        className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select use case</option>
                        {EmailTemplateUseCase.list.map((uc) => (
                          <option key={uc.value} value={uc.value}>
                            {uc.label}
                          </option>
                        ))}
                      </select>
                      {store.errors.useCase && (
                        <p className="text-sm text-destructive mt-1">
                          {store.errors.useCase}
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
                        value={store.status}
                        onChange={(e) =>
                          store.setField("status", e.target.value)
                        }
                        onBlur={(e) =>
                          store.blurField("status", e.target.value)
                        }
                        className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select status</option>
                        {EmailTemplateStatus.list.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {store.errors.status && (
                        <p className="text-sm text-destructive mt-1">
                          {store.errors.status}
                        </p>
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
                      value={store.subject}
                      onChange={(e) =>
                        store.setField("subject", e.target.value)
                      }
                      onBlur={(e) =>
                        store.blurField("subject", e.target.value)
                      }
                      placeholder="Enter the subject for the email template"
                      className="w-full"
                    />
                    {store.errors.subject && (
                      <p className="text-sm text-destructive mt-1">
                        {store.errors.subject}
                      </p>
                    )}
                  </div>

                  {/* Custom Variables */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Variables
                    </label>
                    <Input
                      name="customVariables"
                      value={store.customVariables}
                      onChange={(e) =>
                        store.setField("customVariables", e.target.value)
                      }
                      placeholder="Enter custom variables (comma-separated)"
                      className="w-full"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Example: {"{{name}}, {{email}}"}
                    </p>
                  </div>

                  {/* Body (HTML Editor) */}
                  <div className="w-full">
                    <label className="block text-sm font-medium mb-2">
                      Body (HTML) <span className="text-destructive">*</span>
                    </label>
                    <div className="w-full" onBlur={() => store.blurField("body", store.body)}>
                      <RichTextEditor
                        content={store.body}
                        onChange={(html) => store.setField("body", html)}
                      />
                    </div>
                    {store.errors.body && (
                      <p className="text-sm text-destructive mt-1">
                        {store.errors.body}
                      </p>
                    )}
                  </div>
                </div>
              </AdminScrollableContainer>
            </form>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl shadow-lg p-6 w-[600px]">
                  <h2 className="text-lg font-semibold mb-3">Email Preview</h2>
                  <h3 className="font-medium mb-2">{store.subject}</h3>
                  <div
                    className="border p-4 rounded-md bg-gray-50 text-gray-700"
                    dangerouslySetInnerHTML={{ __html: store.body }}
                  />
                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => store.closePreview()} variant="outline">
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </Observer>
    </EmailTemplateCreateContext.Provider>
  );
}
