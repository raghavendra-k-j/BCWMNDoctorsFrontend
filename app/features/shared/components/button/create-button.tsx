import { Button } from "@/ui/components/button";
import { Plus, Save } from "lucide-react";
import { forwardRef } from "react";

type ButtonProps = React.ComponentProps<typeof Button>;

interface CreateButtonProps extends Omit<ButtonProps, 'children'> {
    text: string;
}

export const CreateButton = forwardRef<HTMLButtonElement, CreateButtonProps>(
    ({ text, ...buttonProps }, ref) => {
        return (
            <Button {...buttonProps} ref={ref}>
                <Plus className="size-4" />
                {text}
            </Button>
        );
    }
);

CreateButton.displayName = "CreateButton";