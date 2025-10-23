// features/admin/sms-templates/SmsMessageEdit.tsx
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { SmsTemplateEditStore } from "./smstemplate_edit_store";
import { SmsTemplateEditContext } from "./smstemplateedit_context";
import { Button } from "@/ui/components/button";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Eye } from "lucide-react";
import { SmsUseCases, SmsStatuses } from "@/domain/sms/models/sms-model";

export default function SmsMessageEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = new SmsTemplateEditStore(id!);

  useEffect(() => {
    store.fetchTemplate();
  }, [id]);

  return (
    <SmsTemplateEditContext.Provider value={store}>
      <Observer>
        {() => {
          if (store.loading) return <div className="p-6">Loading...</div>;

          return (
            <>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const success = await store.save();
                  if (success) navigate("/notification-settings/sms/templates");
                }}
                className="h-full flex flex-col w-full"
              >
                <AdminHeaderContainer>
                  <AdminPageTitle title="Edit SMS Template" />
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => store.togglePreview(true)}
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
                </AdminHeaderContainer>

                <AdminScrollableContainer className="flex-1 p-6">
                  <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Use Case */}
                      <div>
                        <label className="block text-sm font-medium mb-2">Use Case</label>
                        <select
                          name="useCase"
                          value={store.useCase}
                          onChange={(e) => store.setField("useCase", e.target.value)}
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
                          value={store.status}
                          onChange={(e) => store.setField("status", e.target.value)}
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
                        value={store.variables}
                        onChange={(e) => store.setField("variables", e.target.value)}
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
                        value={store.message}
                        onChange={(e) => store.setField("message", e.target.value)}
                        placeholder="Enter SMS message"
                        className="w-full h-40 border border-input rounded-md px-3 py-2 text-sm resize-vertical"
                      />
                    </div>
                  </div>
                </AdminScrollableContainer>
              </form>

              {/* Preview Modal */}
              {store.isPreviewOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                  <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
                    <h2 className="text-lg font-semibold mb-3">SMS Preview</h2>
                    <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
                      {store.message}
                    </div>
                    <div className="mt-6 flex justify-end">
                      <Button onClick={() => store.togglePreview(false)} variant="outline">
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
    </SmsTemplateEditContext.Provider>
  );
}
