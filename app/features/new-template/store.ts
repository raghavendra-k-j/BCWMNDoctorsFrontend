import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { toast } from "sonner";
import { makeObservable, observable, computed } from "mobx";
import type { NavigateFunction } from "react-router";

interface AdminInsertEmailTemplateStoreProps {
  navigate: NavigateFunction;
}

export class AdminInsertEmailTemplateStore {
  navigate: NavigateFunction;

  // Form fields
  useCase = new InputValue<EmailTemplateUseCase | null>(null);
  status = new InputValue<EmailTemplateStatus | null>(EmailTemplateStatus.ACTIVE);
  subject = new InputValue<string>("");
  body = new InputValue<string>("");
  customVariables = new InputValue<string>(""); // <-- New field for manually entered variables

  // State
  initLoadState: DataState<undefined> = DataState.data(undefined);
  submitState: DataState<number> = DataState.init();
  isPreviewOpen = false;

  constructor({ navigate }: AdminInsertEmailTemplateStoreProps) {
    this.navigate = navigate;

    // Validators
    this.useCase.validator = (value) => (!value ? "Use case is required" : null);
    this.status.validator = (value) => (!value ? "Status is required" : null);
    this.subject.validator = (value) => {
      if (!value || value.trim() === "") return "Subject is required";
      if (value.length < 3) return "Subject must be at least 3 characters";
      if (value.length > 200) return "Subject must not exceed 200 characters";
      return null;
    };
    this.body.validator = (value) => {
      if (!value || value.trim() === "") return "Body is required";
      if (value.length < 10) return "Body must be at least 10 characters";
      return null;
    };

    makeObservable(this, {
      initLoadState: observable.ref,
      submitState: observable.ref,
      isPreviewOpen: observable,
      customVariables: observable,
      availableVariables: computed,
    });
  }

  validateForm(): boolean {
    const fields = [this.useCase, this.status, this.subject, this.body];
    return validateInputValues(fields);
  }

  async submitForm() {
    if (!this.validateForm()) return;

    this.submitState = DataState.loading();

    try {
      // Mock API call
      await new Promise((res) => setTimeout(res, 800));
      const templateId = Math.floor(Math.random() * 1000); // mock ID
      this.submitState = DataState.data(templateId);

      toast.success("Email template created successfully!");
      this.navigate("/admin/email-templates");
    } catch (error) {
      const appError = AppError.fromAny(error);
      this.submitState = DataState.error(appError);
      toast.error(appError.message);
    }
  }

  async loadTemplateData() {
    this.initLoadState = DataState.data(undefined);
  }

  // Preview template methods
  openPreview() {
    this.isPreviewOpen = true;
  }

  closePreview() {
    this.isPreviewOpen = false;
  }

  previewTemplate() {
    if (!this.validateForm()) {
      toast.error("Please fill all required fields before previewing.");
      return;
    }
    this.openPreview();
  }

  /**
   * Extract available template variables from subject, body, and manual input.
   * Returns a sorted array of unique variable names.
   */
  get availableVariables(): string[] {
    const subjectText = this.subject?.value ?? "";
    const bodyText = this.body?.value ?? "";
    const manualVars = this.customVariables.value
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v !== "");

    const vars = new Set<string>([
      ...AdminInsertEmailTemplateStore.extractVariablesFromText(subjectText),
      ...AdminInsertEmailTemplateStore.extractVariablesFromText(bodyText),
      ...manualVars,
    ]);

    return Array.from(vars).sort();
  }

  static extractVariablesFromText(text: string): string[] {
    if (!text) return [];
    const re = /\{\{\s*([^}]+?)\s*\}\}/g;
    const results: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const v = m[1].trim();
      if (v) results.push(v);
    }
    return Array.from(new Set(results));
  }
}
