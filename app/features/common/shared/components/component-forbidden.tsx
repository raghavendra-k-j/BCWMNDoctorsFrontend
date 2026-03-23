import { ComponentEmpty } from "./component-empty";
import { Lock } from "lucide-react";

/** Standard forbidden state display for components when user lacks required permissions.
 * Can be used in both admin and patient modules for consistent forbidden state presentation within cards and smaller containers. */
export function ComponentForbidden() {
    return (
        <ComponentEmpty
            icon={Lock}
            message="Access Denied"
            description="You don't have the required permissions to access this content."
        />
    );
}
