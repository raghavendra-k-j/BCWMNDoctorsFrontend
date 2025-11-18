import React from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Mail, Eye, Mails } from "lucide-react";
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
import { Label } from "@/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select/select";
import { RichTextEditor } from "@/ui/components/html-editor/rich-text-editor";
import { EmailTemplateCreateContext } from "./emailtemplatecreate_context";
import { EmailTemplateCreateStore } from "./emailtemplatecreate_store";
import { adminNotificationsEmailTemplatesRoute } from "@/features/shared/routes/admin-routes";

export default function EmailTemplateCreate() {
  const navigate = useNavigate();
  const store = React.useMemo(() => new EmailTemplateCreateStore(), []);

  const [useCases, setUseCases] = React.useState<{ label: string; value: string }[]>([]);
  const [statuses, setStatuses] = React.useState<{ label: string; value: string }[]>([]);

  React.useEffect(() => {
    store.fetchUseCases().then(setUseCases);
    store.fetchStatuses().then(setStatuses);
  }, [store]);

  return (
    <EmailTemplateCreateContext.Provider value={store}>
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
                <AdminPageCrumb title="New Template" variant="active" icon={Mail} />
              </AdminTitleGroup>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (store.validateForm()) store.togglePreview(true);
                  }}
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
            </AdminPageHeaderBar>

            {/* Scrollable Content */}
            <AdminScrollableContainer className="flex-1 p-6">
              <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
                {/* Use Case + Status */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Use Case */}
                  <div className="space-y-2">
                    <Label>
                      Use Case <span className="text-destructive">*</span>
                    </Label>
                    <Observer>
                      {() => (
                        <Select
                          value={store.formData.useCase?.value || ""}
                          onValueChange={(value) => {
                            const selected = useCases.find((uc) => uc.value === value);
                            if (selected) store.setField("useCase", selected);
                          }}
                        >
                          <SelectTrigger>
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
                      )}
                    </Observer>
                    {store.errors.useCase && (
                      <p className="text-sm text-destructive mt-1">{store.errors.useCase}</p>
                    )}
                  </div>

                  {/* Status */}
                  <div className="space-y-2">
                    <Label>
                      Status <span className="text-destructive">*</span>
                    </Label>
                    <Observer>
                      {() => (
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
                      )}
                    </Observer>
                    {store.errors.status && (
                      <p className="text-sm text-destructive mt-1">{store.errors.status}</p>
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
                    value={store.formData.subject || ""}
                    onChange={(e) => store.setField("subject", e.target.value)}
                    onBlur={() => store.setTouched("subject")}
                    placeholder="Enter email subject"
                  />
                  {store.errors.subject && (
                    <p className="text-sm text-destructive mt-1">{store.errors.subject}</p>
                  )}
                </div>

                {/* Variables */}
                <div className="space-y-2">
                  <Label>Placeholders</Label>
                  <Input
                    name="placeholders"
                    value={store.formData.placeholders || ""}
                    onChange={(e) => store.setField("placeholders", e.target.value)}
                    placeholder="Enter placeholders like {{name}}, {{date}}"
                  />
                </div>

                {/* Body */}
                <div className="space-y-2 w-full">
                  <Label>
                    Body (HTML) <span className="text-destructive">*</span>
                  </Label>
                  <div onBlur={() => store.setTouched("body")}>
                    <RichTextEditor
                      content={store.formData.body || ""}
                      onChange={(html) => store.setField("body", html)}
                    />
                  </div>
                  {store.errors.body && (
                    <p className="text-sm text-destructive mt-1">{store.errors.body}</p>
                  )}
                </div>
              </div>
            </AdminScrollableContainer>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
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
    </EmailTemplateCreateContext.Provider>
  );
}
