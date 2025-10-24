// features/admin/whatsapp-templates/WhatsappMessageCreate.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { WhatsappCreateStore } from "./whatsapptemplatecreate_store";
import { WhatsappCreateContext } from "./whatsapptemplatecreate_context";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Eye } from "lucide-react";
import {
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/models/whatsapp-model";

export default function WhatsappMessageCreate() {
  const navigate = useNavigate();
  const store = new WhatsappCreateStore();

  return (
    <WhatsappCreateContext.Provider value={store}>
      <Observer>
        {() => (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const success = await store.save();
                if (success)
                  navigate("/notification-settings/whatsapp/templates");
              }}
              className="h-full flex flex-col w-full"
            >
              <AdminHeaderContainer>
                <AdminPageTitle title="New WhatsApp Template" />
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
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Use Case */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Use Case <span className="text-destructive">*</span>
                      </label>
                      <select
                        name="useCase"
                        value={store.useCase}
                        onChange={(e) => store.setField("useCase", e.target.value)}
                        onBlur={(e) => store.blurField("useCase", e.target.value)}
                        className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select use case</option>
                        {WhatsappUseCases.map((uc) => (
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
                        onChange={(e) => store.setField("status", e.target.value)}
                        onBlur={(e) => store.blurField("status", e.target.value)}
                        className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select status</option>
                        {WhatsappStatuses.map((s) => (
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

                  {/* Variables */}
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
                      value={store.message}
                      onChange={(e) => store.setField("message", e.target.value)}
                      onBlur={(e) => store.blurField("message", e.target.value)}
                      placeholder="Enter WhatsApp message"
                      className="w-full h-40 border border-input rounded-md px-3 py-2 text-sm resize-vertical"
                    />
                    {store.errors.message && (
                      <p className="text-sm text-destructive mt-1">
                        {store.errors.message}
                      </p>
                    )}
                  </div>
                </div>
              </AdminScrollableContainer>
            </form>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
                  <h2 className="text-lg font-semibold mb-3">WhatsApp Preview</h2>
                  <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
                    {store.message}
                  </div>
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
    </WhatsappCreateContext.Provider>
  );
}
