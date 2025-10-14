import { redirect } from "react-router";
import type { Route } from "./+types/redirect";

export function loader({ params }: Route.LoaderArgs) {
    const userId = params.userId;
    return redirect(`/admin/users-redesign/${userId}/profile`);
}
