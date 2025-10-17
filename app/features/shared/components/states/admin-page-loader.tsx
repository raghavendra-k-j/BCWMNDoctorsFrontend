import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";

export function AdminPageLoader() {
    return (<Center className="h-full">
        <Spinner className="size-10" />
    </Center>);
}