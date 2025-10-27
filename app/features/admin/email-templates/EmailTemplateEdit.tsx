import React, { useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Mail, Eye, Mails, PlusCircle } from "lucide-react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { RichTextEditor } from "@/ui/components/html-editor/RichTextEditor";
import { Label } from "@/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select/select";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateEditStore } from "./emailtemplateedit_store";
import { EmailTemplateEditContext } from "./emailtemplateedit_context";
import {
  adminNotificationsEmailTemplatesRoute,
  adminNotificationsEmailTemplatesNewRoute,
} from "@/features/shared/routes/admin-routes";

export default function EmailTemplateEdit() {
  const params = useParams();
  const navigate = useNavigate();

  // Accept either `id` or `templateId` route param
  const idParam = (params as any).id || (params as any).templateId || null;

  const store = useMemo(() => new EmailTemplateEditStore(idParam), [idParam]);

  useEffect(() => {
    store.loadTemplate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idParam]);

  return (
    <EmailTemplateEditContext.Provider value={store}>
      <Observer>
        {() => {
          if (store.isLoading) return <div className="p-6">Loading...</div>;

          return (
            <>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const success = await store.save();
                  if (success) navigate(adminNotificationsEmailTemplatesRoute);
                }}
                className="h-full flex flex-col w-full"
              >
                {/* Header with Breadcrumbs */}
                <AdminPageHeaderBar>
                  <AdminTitleGroup>
                    <AdminPageCrumb
                      title="Email Templates"
                      variant="inactive"
                      to={adminNotificationsEmailTemplatesRoute}
                      icon={Mails}
                    />
                    
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                      title="Edit Template"
                      variant="active"
                      icon={Mail}
                    />
                  </AdminTitleGroup>

                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => store.previewTemplate()}
                      disabled={store.isSaving}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </Button>
                    <SaveButton
                      text={store.isSaving ? "Saving..." : "Save"}
                      type="submit"
                      loading={store.isSaving}
                      disabled={store.isSaving}
                    />
                  </div>
                </AdminPageHeaderBar>

                {/* Main Content */}
                <AdminScrollableContainer className="flex-1 p-6">
                  <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
                    {/* Use Case & Status */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Use Case (Disabled Select) */}
                      <div className="space-y-2">
                        <Label>
                          Use Case <span className="text-destructive">*</span>
                        </Label>
                        <Observer>
                          {() => (
                            <Select
                              value={store.useCase}
                              onValueChange={(value) =>
                                store.setField("useCase", value)
                              }
                              disabled
                            >
                              <SelectTrigger disabled>
                                <SelectValue placeholder="Select use case" />
                              </SelectTrigger>
                              <SelectContent>
                                {EmailTemplateUseCase.list.map((uc) => (
                                  <SelectItem key={uc.value} value={uc.value}>
                                    {uc.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </Observer>
                        {store.errors.useCase && (
                          <p className="text-sm text-destructive mt-1">
                            {store.errors.useCase}
                          </p>
                        )}
                      </div>

                      {/* Status (Disabled Select) */}
                      <div className="space-y-2">
                        <Label>
                          Status <span className="text-destructive">*</span>
                        </Label>
                        <Observer>
                          {() => (
                            <Select
                              value={store.status}
                              onValueChange={(value) =>
                                store.setField("status", value)
                              }
                              disabled
                            >
                              <SelectTrigger disabled>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                {EmailTemplateStatus.list.map((s) => (
                                  <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </Observer>
                        {store.errors.status && (
                          <p className="text-sm text-destructive mt-1">
                            {store.errors.status}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                      <Label>
                        Subject <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        name="subject"
                        value={store.subject}
                        onChange={(e) =>
                          store.setField("subject", e.target.value)
                        }
                        onBlur={() => store.blurField("subject")}
                        className="w-full"
                        placeholder="Enter the subject for the email template"
                      />
                      {store.errors.subject && (
                        <p className="text-sm text-destructive mt-1">
                          {store.errors.subject}
                        </p>
                      )}
                    </div>

                    {/* Variables */}
                    <div className="space-y-2">
                      <Label>Variables</Label>
                      <Input
                        name="customVariables"
                        value={store.customVariables}
                        onChange={(e) =>
                          store.setField("customVariables", e.target.value)
                        }
                        className="w-full"
                        placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                      />
                    </div>

                    {/* Body */}
                    <div className="space-y-2 w-full">
                      <Label>
                        Body (HTML) <span className="text-destructive">*</span>
                      </Label>
                      <div
                        className="w-full"
                        onBlur={() => store.blurField("body")}
                      >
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
                  <div className="bg-white rounded-xl shadow-lg p-6 w-[600px] max-w-full max-h-[90vh] overflow-auto">
                    <h2 className="text-lg font-semibold mb-3">Email Preview</h2>
                    <h3 className="font-medium mb-2">{store.subject}</h3>
                    <div
                      className="border p-4 rounded-md bg-gray-50 text-gray-700"
                      dangerouslySetInnerHTML={{ __html: store.body }}
                    />
                    <div className="mt-6 flex justify-end">
                      <Button
                        onClick={() => store.closePreview()}
                        variant="outline"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        }}
      </Observer>
    </EmailTemplateEditContext.Provider>
  );
}
