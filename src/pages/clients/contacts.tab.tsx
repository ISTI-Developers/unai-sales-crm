import { Badge } from '@/components/ui/badge';
import { useClientMisc } from '@/hooks/useClientOptions';
import { useAccess } from '@/hooks/useClients';
import { ClientInformation } from '@/interfaces/client.interface'
import { useAuth } from '@/providers/auth.provider';
import {
    UserRound,
    Mail,
    Phone,
    Cake,
    ContactRound,
} from "lucide-react";
import { useMemo } from 'react';
import { ContactDetail } from './contactDetail';

function ContactsTab({ client }: { client: ClientInformation }) {
    const { user } = useAuth();
    const { access: viewAll } = useAccess("clients.viewAll");
    const { access: viewContact } = useAccess("clients.viewContactInformation");
    const { data = [] } = useClientMisc();
    const contactPersons = client.contact_persons;

    const isViewable = useMemo(() => {
        if (!user) return false;

        if (client.sales_unit_id === user.sales_unit?.sales_unit_id) {
            return true;
        }
        return viewAll && viewContact;
    }, [client.sales_unit_id, user, viewAll, viewContact])

    if (!isViewable) {
        return <div className="flex shadow bg-white p-4 border rounded-xl gap-4 items-center justify-center">
            <div className="text-center text-zinc-500">
                Only the admin and the client account owner can view this contact information details.
            </div>
        </div>
    }
    return (
        <div>
            {contactPersons.map(contact => {
                const source = data.find(
                    item => item.misc_id === contact.source
                );

                const hasDetails = Boolean(
                    contact.email_address ||
                    contact.contact_number ||
                    contact.birthday ||
                    source
                );

                return (
                    <div
                        key={contact.ID}
                        className="group flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md"
                    >
                        <div className="flex items-start gap-3">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
                                <UserRound className="size-6" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold leading-tight break-words">
                                    {contact.name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {contact.designation}
                                </p>
                            </div>

                            {contact.is_primary && (
                                <Badge
                                    variant="outline"
                                    className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 text-emerald-700"
                                >
                                    Primary
                                </Badge>
                            )}
                        </div>

                        {hasDetails && (
                            <div className="grid gap-2.5 border-t pt-3 text-sm">
                                {contact.email_address && (
                                    <ContactDetail icon={Mail}>
                                        <a
                                            href={`mailto:${contact.email_address}`}
                                            className="break-all hover:text-primary hover:underline"
                                        >
                                            {contact.email_address}
                                        </a>
                                    </ContactDetail>
                                )}

                                {contact.contact_number && (
                                    <ContactDetail icon={Phone}>
                                        <a
                                            href={`tel:${contact.contact_number}`}
                                            className="hover:text-primary hover:underline"
                                        >
                                            {contact.contact_number}
                                        </a>
                                    </ContactDetail>
                                )}

                                {contact.birthday && (
                                    <ContactDetail icon={Cake}>
                                        {contact.birthday}
                                    </ContactDetail>
                                )}

                                {source && (
                                    <ContactDetail icon={ContactRound}>
                                        <span className="text-muted-foreground">
                                            {source.name}
                                        </span>
                                    </ContactDetail>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    )
}

export default ContactsTab