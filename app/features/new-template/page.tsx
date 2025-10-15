import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { RichTextEditor } from "@/ui/components/html-editor/RichTextEditor";
import { Mail, Eye } from "lucide-react";
import { toast } from "sonner";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useNavigate } from "react-router";
import {
  AdminInsertEmailTemplateContext,
  useAdminInsertEmailTemplateStore,
} from "./context";
import { AdminInsertEmailTemplateStore } from "./store";
import { EmailTemplatePreviewDialog } from "./email-template-preview-dialog";

export default function AdminInsertEmailTemplatePage() {
  const navigate = useNavigate();

  const storeRef = useRef<AdminInsertEmailTemplateStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new AdminInsertEmailTemplateStore({
      navigate: navigate,
    });
  }

  return (
    <AdminInsertEmailTemplateContext.Provider value={storeRef.current}>
      <PageInner />
    </AdminInsertEmailTemplateContext.Provider>
  );
}

function PageInner() {
  const store = useAdminInsertEmailTemplateStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.submitForm();
  };

  return (
    <>
      <AdminFixedMain asChild>
        <form onSubmit={handleSubmit}>
          <AdminHeaderContainer>
            <AdminPageTitle title="New Email Template" icon={Mail} />
            <div className="flex items-center gap-3">
              <Observer>
                {() => (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => store.previewTemplate()}
                    disabled={store.submitState.isLoading}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                )}
              </Observer>
              <Observer>
                {() => (
                  <SaveButton
                    text={store.submitState.isLoading ? "Saving..." : "Save"}
                    type="submit"
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                  />
                )}
              </Observer>
            </div>
          </AdminHeaderContainer>

          <AdminScrollableContainer className="p-6">
            <Observer>
              {() => {
                if (store.initLoadState.isLoaded) {
                  return <TemplateForm />;
                } else if (store.initLoadState.isError) {
                  const appError = AppError.fromAny(store.initLoadState.error);
                  return (
                    <EasyRetriableErrorState
                      error={appError}
                      onClickRetry={() => store.loadTemplateData()}
                    />
                  );
                }
                return (
                  <Center>
                    <Spinner />
                  </Center>
                );
              }}
            </Observer>
          </AdminScrollableContainer>
        </form>
      </AdminFixedMain>

      {/* Preview Dialog */}
      <Observer>
        {() => (
          <EmailTemplatePreviewDialog
            open={store.isPreviewOpen}
            onClose={() => store.closePreview()}
            useCase={store.useCase.value?.label || ""}
            status={store.status.value?.value || ""}
            subject={store.subject.value}
            body={store.body.value}
          />
        )}
      </Observer>
    </>
  );
}

function TemplateForm() {
  const store = useAdminInsertEmailTemplateStore();

  // Variables are computed in the store (extracted from subject + body)

  return (
    <div className="bg-surface shadow-sm p-6 rounded space-y-6">
      {/* USE CASE + STATUS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SelectField
          label="Use Case"
          required
          field={store.useCase}
          placeholder="Select use case"
          options={EmailTemplateUseCase.list}
          valueGetter={(v: EmailTemplateUseCase | null) => v?.value || ""}
          valueSetter={(value: string) =>
            value === "" ? null : EmailTemplateUseCase.fromValue(value)
          }
          optionValueGetter={(u: EmailTemplateUseCase) => u.value}
          optionLabelGetter={(u: EmailTemplateUseCase) => u.label}
          clearable={true}
        />

        <SelectField
          label="Status"
          required
          field={store.status}
          placeholder="Select status"
          options={EmailTemplateStatus.list}
          valueGetter={(s: EmailTemplateStatus | null) => s?.value || ""}
          valueSetter={(value: string) =>
            value === "" ? null : EmailTemplateStatus.fromValue(value)
          }
          optionValueGetter={(s: EmailTemplateStatus) => s.value}
          optionLabelGetter={(s: EmailTemplateStatus) => s.label}
          clearable={true}
        />
      </div>

      {/* SUBJECT FIELD */}
      <TextField
        label="Subject"
        required
        field={store.subject}
        placeholder="Enter email subject"
      />

      {/* VARIABLES SECTION - reads computed availableVariables from the store */}
      <Observer>
        {() => {
          const variables = store.availableVariables;
          if (!variables || variables.length === 0) return null;
          return (
            <div className="bg-muted/30 border rounded p-4">
              <h4 className="text-sm font-semibold mb-2">Variables</h4>
              <div className="flex flex-wrap gap-2">
                {variables.map((variable, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-background border rounded text-sm font-mono"
                  >
                    {"{{" + variable + "}}"}
                  </span>
                ))}
              </div>
            </div>
          );
        }}
      </Observer>

      {/* BODY FIELD */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Body (HTML) <span className="text-destructive">*</span>
        </label>
        <Observer>
          {() => (
            <RichTextEditor
              key={store.body.value}
              content={store.body.value}
              onChange={(html) => store.body.set(html)}
            />
          )}
        </Observer>
        <Observer>
          {() =>
            store.body.error ? (
              <p className="text-sm text-destructive mt-1">
                {store.body.error}
              </p>
            ) : null
          }
        </Observer>
        <p className="text-sm text-muted-foreground mt-2">
          You can use HTML tags and placeholders directly in the editor. <br />
          Common placeholders: {"{{patient_name}}"}, {"{{user_name}}"}, {"{{modified_date}}"}, {"{{modified_time}}"}.
        </p>
      </div>
    </div>
  );
}