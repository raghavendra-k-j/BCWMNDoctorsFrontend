import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";

export function PatientPageLoader() {
    return (
        <Center>
            <Spinner className="size-10" />
        </Center>
    );
}
