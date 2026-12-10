import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface ContactDetailProps {
    icon: LucideIcon;
    children: ReactNode;
}

export function ContactDetail({
    icon: Icon,
    children,
}: ContactDetailProps) {
    return (
        <div className="flex items-center gap-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
                {children}
            </div>
        </div>
    );
}