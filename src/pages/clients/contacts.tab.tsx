import { Badge } from '@/components/ui/badge';
import { useClientMisc } from '@/hooks/useClientOptions';
import { useAccess } from '@/hooks/useClients';
import { ClientInformation } from '@/interfaces/client.interface'
import { useAuth } from '@/providers/auth.provider';
import {
    Pencil,
    Plus,
    UserRound,
    Mail,
    Phone,
    Cake,
    ContactRound,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ContactDetail } from './contactDetail';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSources } from '@/hooks/useClientOptions';
import { useUpdateContactPerson } from '@/hooks/useClients';
import { useToast } from '@/hooks/use-toast';
import { ContactPerson } from '@/interfaces/client.interface';
import { TabsContent } from '@/components/ui/tabs';

type ContactForm = Omit<ContactPerson, 'ID' | 'client_id'>;
const emptyContact = (): ContactForm => ({ name: '', designation: '', contact_number: '', email_address: '', birthday: '', is_primary: false, source: null });

function ContactsTab({ client }: { client: ClientInformation }) {
    const { user } = useAuth();
    const { access: viewAll } = useAccess("clients.viewAll");
    const { access: viewContact } = useAccess("clients.viewContactInformation");
    const { data = [] } = useClientMisc();
    const { data: sources = [] } = useSources();
    const { mutate: updateClient, isPending } = useUpdateContactPerson(String(client.client_id));
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<ContactPerson | null>(null);
    const [form, setForm] = useState<ContactForm>(emptyContact);
    const contactPersons = client.contact_persons;

    const isViewable = useMemo(() => {
        if (!user) return false;

        if (client.sales_unit_id === user.sales_unit?.sales_unit_id) {
            return true;
        }
        return viewAll && viewContact;
    }, [client.sales_unit_id, user, viewAll, viewContact])

    const canEdit = useMemo(() => {
        if (!user) return false;
        return user.sales_unit?.sales_unit_id === client.sales_unit_id || viewAll;
    }, [client.sales_unit_id, user, viewAll]);

    useEffect(() => {
        if (!open) return;
        setForm(editing ? {
            name: editing.name,
            designation: editing.designation,
            contact_number: editing.contact_number ?? '',
            email_address: editing.email_address ?? '',
            birthday: editing.birthday ?? '',
            is_primary: Boolean(editing.is_primary),
            source: editing.source,
        } : { ...emptyContact(), is_primary: client.contact_persons.length === 0 });
    }, [open, editing, client.contact_persons.length]);

    const saveContact = (event: FormEvent) => {
        event.preventDefault();
        const contact = { ...form, is_primary: form.is_primary || client.contact_persons.length === 0 };
        const contacts = editing
            ? client.contact_persons.map(item => item.ID === editing.ID ? { ...item, ...contact } : { ...item, is_primary: contact.is_primary ? false : Boolean(item.is_primary) })
            : [...client.contact_persons.map(item => ({ ...item, is_primary: contact.is_primary ? false : Boolean(item.is_primary) })), { ...contact, ID: 0, client_id: client.client_id }];
        updateClient({ contact_persons: contacts }, {
            onSuccess: () => {
                toast({ title: editing ? 'Contact person updated' : 'Contact person added', variant: 'success' });
                setOpen(false);
                setEditing(null);
            },
            onError: () => toast({ title: 'Unable to save contact person', variant: 'destructive' }),
        });
    };

    if (!isViewable) {
        return <div className="flex shadow bg-white p-4 border rounded-xl gap-4 items-center justify-center">
            <div className="text-center text-zinc-500">
                Only the admin and the client account owner can view this contact information details.
            </div>
        </div>
    }
    return (
        <TabsContent className='relative' value="Contact">
            {canEdit && <div className="absolute -top-10 right-0 flex justify-end"><Button size="sm" className='rounded-lg' onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1 size-4" />Add Contact Person</Button></div>}
            <div className="space-y-3">
                {contactPersons.length === 0 && <p className="rounded-xl border bg-white p-4 text-sm text-muted-foreground">No contact persons have been added.</p>}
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

                                <div className="ml-auto flex shrink-0 items-center gap-2">
                                    {!!contact.is_primary && (
                                        <Badge
                                            variant="outline"
                                            className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 text-emerald-700"
                                        >
                                            Primary
                                        </Badge>
                                    )}
                                    {canEdit && <Button variant="ghost" size="icon" aria-label={`Edit ${contact.name}`} onClick={() => { setEditing(contact); setOpen(true); }}><Pencil className="size-4" /></Button>}
                                </div>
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
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editing ? 'Edit Contact Person' : 'Add Contact Person'}</DialogTitle><DialogDescription>Enter the contact person's details.</DialogDescription></DialogHeader>
                        <form onSubmit={saveContact} className="space-y-4">
                            {(['name', 'designation', 'contact_number', 'email_address'] as const).map(field => <div key={field} className="space-y-1.5"><Label htmlFor={`contact-${field}`}>{field.replace('_', ' ').replace(/^./, c => c.toUpperCase())}{field === 'name' || field === 'designation' ? ' *' : ''}</Label><Input id={`contact-${field}`} type={field === 'email_address' ? 'email' : 'text'} required={field === 'name' || field === 'designation'} value={form[field] ?? ''} onChange={event => setForm(prev => ({ ...prev, [field]: event.target.value }))} /></div>)}
                            <div className="space-y-1.5"><Label htmlFor="contact-birthday">Birthday</Label><Input id="contact-birthday" type="date" value={form.birthday ?? ''} onChange={event => setForm(prev => ({ ...prev, birthday: event.target.value }))} /></div>
                            <div className="space-y-1.5"><Label>Source</Label><Select value={form.source == null ? '' : String(form.source)} onValueChange={value => setForm(prev => ({ ...prev, source: Number(value) }))}><SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger><SelectContent>{sources.filter(source => source.misc_id !== 0).map(source => <SelectItem key={source.misc_id} value={String(source.misc_id)}>{source.name}</SelectItem>)}</SelectContent></Select></div>
                            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_primary} onChange={event => setForm(prev => ({ ...prev, is_primary: event.target.checked }))} />Primary contact</label>
                            <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Save Contact'}</Button></DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </TabsContent>
    )
}

export default ContactsTab
