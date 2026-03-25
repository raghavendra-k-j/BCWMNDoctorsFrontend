// import { cn } from "@/ui/utils/cn";
// import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
// import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

// export function QuickDrawerHeader({ title, description, children }: { title: string; description?: string, children?: React.ReactNode }) {
//     return (<div className="px-4 py-2 border-b border-default flex items-center justify-between gap-4">
//         <div>
//             <h1 className="text-lg font-bold">{title}</h1>
//             {description && <p className="text-sm text-secondary">{description}</p>}
//         </div>
//         {children && <div className="flex items-center gap-2">
//             {children}
//         </div>}
//         <VisuallyHidden>
//             <DialogTitle>
//                 {title}
//             </DialogTitle>
//             <DialogDescription>
//                 {description}
//             </DialogDescription>
//         </VisuallyHidden>
//     </div>);
// }

// export function QuickDrawerFooter({ children }: { children: React.ReactNode }) {
//     return (<div className="px-4 py-2 border-t border-default flex gap-2 justify-end">
//         {children}
//     </div>);
// }


// export function QuickDrawerBody({ children, className }: { children: React.ReactNode, className?: string }) {
//     return (<div className={cn("flex-1 overflow-y-auto p-4", className)}>
//         {children}
//     </div>);
// }
import { cn } from "@/ui/utils/cn";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export function QuickDrawerHeader({ title, description, children, titleExtras }: { title: string; description?: string, children?: React.ReactNode, titleExtras?: React.ReactNode }) {
    return (<div className="px-4 py-2 border-b border-default flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold">{title}</h1>
            {titleExtras}
            {description && <p className="text-sm text-secondary">{description}</p>}
        </div>
        {children && <div className="flex items-center gap-2">
            {children}
        </div>}
        <VisuallyHidden>
            <DialogTitle>
                {title}
            </DialogTitle>
            <DialogDescription>
                {description}
            </DialogDescription>
        </VisuallyHidden>
    </div>);
}

export function QuickDrawerFooter({ children }: { children: React.ReactNode }) {
    return (<div className="px-4 py-2 border-t border-default flex gap-2 justify-end">
        {children}
    </div>);
}


export function QuickDrawerBody({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn("flex-1 overflow-y-auto p-4", className)}>
        {children}
    </div>);
}