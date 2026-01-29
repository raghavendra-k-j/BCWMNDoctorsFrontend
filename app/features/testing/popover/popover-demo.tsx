import { IcdCodeSelector } from "@/features/common/icd-codes-selector";
import * as Popover from "@radix-ui/react-popover";



export default function PopoverDemoPage() {
    return (<div>
        <h1>Popover Demo</h1>
        <div className="max-w-lg mx-auto">
            <IcdCodeSelector enableSearchModeChange={false} />
        </div>
    </div>);
}


function ActualPopover() {
    return (
        <Popover.Root defaultOpen={true} modal={false}>
            <Popover.Trigger>Open</Popover.Trigger>
            <Popover.Portal>
                <Popover.Content
                    sideOffset={10}
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    avoidCollisions={true}
                    collisionPadding={20}
                    style={{
                        width: '100%',
                        maxWidth: 'min(var(--radix-popover-content-available-width), 448px)',
                        maxHeight: 'min(var(--radix-popover-content-available-height), 448px)'
                    }}
                    className="bg-surface shadow-lg border border-default p-4 focus:outline-none overflow-auto"
                >
                    <CollisionTestContentInner />
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}


function CollisionTestContentInner() {
    let lettsInWord = 4;
    let wordsInParagraph = 10;
    let paragraphs = 10;
    let words = [];
    for (let i = 0; i < wordsInParagraph; i++) {
        words.push("Lorem ipsum dolor sit amet consectetur adipisicing elit. ");
    }
    let content = [];
    for (let i = 0; i < paragraphs; i++) {
        content.push(words);
    }
    return (<div>
        {content}
    </div>);
}