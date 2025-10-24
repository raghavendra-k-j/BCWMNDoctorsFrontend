// features/admin/sms-templates/smstemplateedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { getSmsTemplate, updateSmsTemplate } from "@/domain/sms/services/sms-create-edit-service";

export class SmsTemplateEditStore {
  id: string;
  useCase = "";
  status = "";
  message = "";
  variables = "";
  loading = true;
  isSaving = false;
  isPreviewOpen = false;

  constructor(id: string) {
    makeAutoObservable(this);
    this.id = id;
  }

  async fetchTemplate() {
    this.loading = true;
    try {
      const data = await getSmsTemplate(this.id);
      runInAction(() => {
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.message = data.message || "";
        this.variables = data.variables || "";
      });
    } catch {
      toast.error("Failed to load SMS template");
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  setField(name: string, value: string) {
    (this as any)[name] = value;
  }

  async save() {
    this.isSaving = true;
    try {
      await updateSmsTemplate(this.id, {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        variables: this.variables,
      });
      toast.success("SMS message template updated");
      return true;
    } catch {
      toast.error("Failed to update template");
      return false;
    } finally {
      this.isSaving = false;
    }
  }

  togglePreview(open: boolean) {
    this.isPreviewOpen = open;
  }
}
