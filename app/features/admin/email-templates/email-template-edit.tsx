import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Mail, Mails, Eye } from "lucide-react";
import { EmailTemplateEditStore } from "./emailtemplateedit_store";
import { EmailTemplateEditContext } from "./emailtemplateedit_context";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { RichTextEditor } from "@/ui/components/html-editor/rich-text-editor";
import { adminNotificationsEmailTemplatesRoute } from "@/features/shared/routes/admin-routes";

export default function EmailTemplateEdit() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const store = React.useMemo(() => new EmailTemplateEditStore(templateId || null), [templateId]);

  const [useCases, setUseCases] = React.useState<{ label: string; value: string }[]>([]);
  const [statuses, setStatuses] = React.useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    store.fetchUseCases().then(setUseCases);
    store.fetchStatuses().then(setStatuses);
    store.loadTemplate();
  }, [templateId]);

  return (
    <EmailTemplateEditContext.Provider value={store}>
      <Observer>
        {() => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              store.handleSubmit(() => navigate(adminNotificationsEmailTemplatesRoute));
            }}
            className="h-full flex flex-col w-full"
          >
            {/* Header */}
            <AdminPageHeaderBar>
              <AdminTitleGroup>
                <AdminPageCrumb
                  title="Email Templates"
                  variant="inactive"
                  to={adminNotificationsEmailTemplatesRoute}
                  icon={Mails}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb title="Edit Template" variant="active" icon={Mail} />
              </AdminTitleGroup>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (store.validateForm()) store.togglePreview(true);
                  }}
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
                {store.isLoading ? (
                  <p className="text-center text-gray-500">Loading template...</p>
                ) : (
                  <>
                    {/* Use Case + Status */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Use Case</Label>
                        <Select
                          value={store.formData.useCase?.value || ""}
                          onValueChange={(value) => {
                            const selected = useCases.find((uc) => uc.value === value);
                            if (selected) store.setField("useCase", selected);
                          }}
                          disabled
                        >
                          <SelectTrigger disabled>
                            <SelectValue placeholder="Select use case" />
                          </SelectTrigger>
                          <SelectContent>
                            {useCases.map((uc) => (
                              <SelectItem key={uc.value} value={uc.value}>
                                {uc.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {store.errors.useCase && <p className="text-sm text-destructive">{store.errors.useCase}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                          value={store.formData.status?.value || ""}
                          onValueChange={(value) => {
                            const selected = statuses.find((s) => s.value === value);
                            if (selected) store.setField("status", selected);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {statuses.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {store.errors.status && <p className="text-sm text-destructive">{store.errors.status}</p>}
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                      <Label>Subject</Label>
                      <Input
                        value={store.formData.subject || ""}
                        onChange={(e) => store.setField("subject", e.target.value)}
                        onBlur={() => store.setTouched("subject")}
                        placeholder="Enter email subject"
                      />
                      {store.errors.subject && <p className="text-sm text-destructive">{store.errors.subject}</p>}
                    </div>

                    {/* Placeholders */}
                    <div className="space-y-2">
                      <Label>Placeholders</Label>
                      <Input
                        value={store.formData.placeholders || ""}
                        onChange={(e) => store.setField("placeholders", e.target.value)}
                        placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                      />
                    </div>

                    {/* Body */}
                    <div className="space-y-2">
                      <Label>Body (HTML)</Label>
                      <RichTextEditor
                        content={store.formData.body || ""}
                        onChange={(html) => store.setField("body", html)}
                      />
                      {store.errors.body && <p className="text-sm text-destructive">{store.errors.body}</p>}
                    </div>
                  </>
                )}
              </div>
            </AdminScrollableContainer>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl overflow-auto">
                  <h2 className="text-lg font-semibold mb-3">Email Preview</h2>
                  <h3 className="font-medium mb-2">{store.formData.subject}</h3>
                  <div
                    className="border p-4 rounded-md bg-gray-50 text-gray-700"
                    dangerouslySetInnerHTML={{ __html: store.formData.body || "" }}
                  />
                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => store.togglePreview(false)} variant="outline">
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </form>
        )}
      </Observer>
    </EmailTemplateEditContext.Provider>
  );
}
