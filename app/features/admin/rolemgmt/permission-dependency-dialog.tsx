import { AlertTriangle } from "lucide-react";
import { ActionDialog, ActionDialogContent, ActionDialogHeader, ActionDialogTitle, ActionDialogBody, ActionDialogFooter } from "@/ui/components/dialog/action-dialog";
import { Button } from "@/ui/components/button";
import type { Permission } from "@/domain/common/models/permission";

export type PermissionDependencyDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    permissionName: string;
    affectedPermissions: Permission[];
    onConfirm: () => void;
    onCancel: () => void;
};

export function PermissionDependencyDialog({
    open,
    onOpenChange,
    permissionName,
    affectedPermissions,
    onConfirm,
    onCancel,
}: PermissionDependencyDialogProps) {
    return (
        <ActionDialog open={open} onOpenChange={onOpenChange}>
            <ActionDialogContent className="max-w-md">
                <ActionDialogHeader className="border-b border-default">
                    <ActionDialogTitle className="flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-5 w-5" />
                        <span>Permission Dependency Warning</span>
                    </ActionDialogTitle>
                </ActionDialogHeader>
                
                <ActionDialogBody className="p-6">
                    <div className="space-y-4">
                        <p className="text-sm text-default">
                            Unchecking <strong className="text-strong">{permissionName}</strong> will also 
                            uncheck the following {affectedPermissions.length} {affectedPermissions.length === 1 ? 'permission' : 'permissions'} 
                            that depend on it:
                        </p>
                        
                        <div className="max-h-48 overflow-y-auto rounded-md border border-secondary bg-surface p-3">
                            <ul className="space-y-2">
                                {affectedPermissions.map((permission) => (
                                    <li 
                                        key={permission.id} 
                                        className="text-sm text-default flex items-start gap-2"
                                    >
                                        <span className="text-amber-500 mt-1">•</span>
                                        <div>
                                            <div className="font-medium">{permission.name}</div>
                                            {permission.description && (
                                                <div className="text-xs text-muted mt-0.5">
                                                    {permission.description}
                                                </div>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        
                        <p className="text-sm text-muted">
                            Do you want to continue?
                        </p>
                    </div>
                </ActionDialogBody>
                
                <ActionDialogFooter className="border-t border-default">
                    <Button 
                        variant="outline" 
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button 
                        variant="destructive" 
                        onClick={onConfirm}
                    >
                        Uncheck All
                    </Button>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}
