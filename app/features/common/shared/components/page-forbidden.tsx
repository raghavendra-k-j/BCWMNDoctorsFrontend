import { PageEmpty } from "./page-empty";
import { Lock } from "lucide-react";

/** Standard forbidden state display for pages when user lacks required permissions.
 * Can be used in both admin and patient modules for consistent forbidden state presentation. */
export function PageForbidden() {
    return (
        <PageEmpty
            icon={Lock}
            message="Access Denied"
            description="You don't have the required permissions to access this page."
        />
    );
}
