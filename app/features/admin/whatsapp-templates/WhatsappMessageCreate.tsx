import React from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Eye, MessageSquare, MessagesSquare } from "lucide-react";
import { WhatsappTemplateCreateStore } from "./whatsapptemplatecreate_store";
import { WhatsappTemplateCreateContext } from "./whatsapptemplatecreate_context";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select/select";
import { adminNotificationswhattsappTemplatesRoute } from "@/features/shared/routes/admin-routes";

export default function WhatsappTemplateCreate() {
  const navigate = useNavigate();
  const store = React.useMemo(() => new WhatsappTemplateCreateStore(), []);

  const [useCases, setUseCases] = React.useState<{ label: string; value: string }[]>([]);
  const [statuses, setStatuses] = React.useState<{ label: string; value: string }[]>([]);

  React.useEffect(() => {
    store.fetchUseCases().then(setUseCases);
    store.fetchStatuses().then(setStatuses);
  }, [store]);

  return (
    <WhatsappTemplateCreateContext.Provider value={store}>
      <Observer>
        {() => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              store.handleSubmit(() => navigate(adminNotificationswhattsappTemplatesRoute));
            }}
            className="h-full flex flex-col w-full"
          >
            {/* Header */}
            <AdminPageHeaderBar>
              <AdminTitleGroup>
                <AdminPageCrumb
                  title="WhatsApp Templates"
                  variant="inactive"
                  to={adminNotificationswhattsappTemplatesRoute}
                  icon={MessagesSquare}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb title="New Template" variant="active" icon={MessageSquare} />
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Use Case */}
                  <div className="space-y-2">
                    <Label>Use Case <span className="text-destructive">*</span></Label>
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
                    <Label>Status <span className="text-destructive">*</span></Label>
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

                {/* Variables */}
                <div className="space-y-2">
                  <Label>Variables</Label>
                  <Input
                    type="text"
                    name="customVariables"
                    value={store.formData.customVariables || ""}
                    onChange={(e) => store.setField("customVariables", e.target.value)}
                    placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                  />
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <Label>Message <span className="text-destructive">*</span></Label>
                  <Textarea
                    name="message"
                    value={store.formData.message || ""}
                    onChange={(e) => store.setField("message", e.target.value)}
                    onBlur={() => store.setTouched("message")}
                    placeholder="Enter WhatsApp message"
                    className="min-h-32"
                  />
                  {store.errors.message && (
                    <p className="text-sm text-destructive mt-1">{store.errors.message}</p>
                  )}
                </div>
              </div>
            </AdminScrollableContainer>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
                  <h2 className="text-lg font-semibold mb-3">WhatsApp Preview</h2>
                  <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
                    {store.formData.message}
                  </div>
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
    </WhatsappTemplateCreateContext.Provider>
  );
}
