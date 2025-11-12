import { AdminPageEmpty } from "./admin-page-empty";

export function AdminPageForbidden() {
    return (<AdminPageEmpty
        message="Access Denied"
        description="You don’t have the required permissions to access this page."
    />);
}
