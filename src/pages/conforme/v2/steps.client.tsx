import { useMemo, useState } from "react";
import {
    Check,
    Mail,
    Pencil,
    Phone,
    Plus,
    Search,
    UserRound,
    Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ClientBrandCombobox from "@/components/ui/client-brand-combo-box";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    useClient,
    useClients,
} from "@/hooks/useClients";
import { ConformeCart, ConformeContactPerson } from "@/interfaces/requests.interface";
import SkeletonLoader from "@/misc/SkeletonLoader";

type NewContact = Omit<ConformeContactPerson, "ID" | "client_id" | "action" | "save_to_client">;
type SelectedClient = NonNullable<ConformeCart["client"]>;

const emptyContact = (): NewContact => ({
    name: "",
    designation: "",
    contact_number: "",
    email_address: "",
    birthday: "",
    is_primary: false,
    source: null,
});

const contactFields = [
    { key: "name", label: "Full name", required: true, type: "text" },
    { key: "designation", label: "Designation", required: true, type: "text" },
    { key: "contact_number", label: "Contact number", required: false, type: "tel" },
    { key: "email_address", label: "Email address", required: false, type: "email" },
    { key: "birthday", label: "Birthday", required: false, type: "date" },
] as const;

interface ClientStepProps {
    values: ConformeCart;
    onChange: (values: Partial<ConformeCart>) => void;
}

function ClientStep({ values, onChange }: ClientStepProps) {
    const { data = [], isLoading } = useClients();
    const { client } = values;

    const value = data.find(
        item => item.client_id === client?.id
    );

    const updateClient = (changes: Partial<SelectedClient>) => {
        if (!client) return;

        onChange({
            client: {
                ...client,
                ...changes,
            },
        });
    };

    return (
        <section className="container-layout grid gap-6 rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">

            {/* Client information */}
            <div className="space-y-4">
                <div>
                    <h2 className="font-semibold text-zinc-900">
                        Client information
                    </h2>
                    <p className="text-sm text-zinc-500">
                        Select a client and confirm their details.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid min-w-0 gap-1.5">
                        <Label>Client name</Label>

                        <SkeletonLoader
                            isLoading={isLoading}
                            className="h-10 w-full"
                        >
                            <ClientBrandCombobox
                                value={value}
                                onValueChange={selected => {
                                    if (!selected) return;

                                    if (selected.client_id === client?.id) return;

                                    console.log(selected);
                                    onChange({
                                        client: {
                                            id: selected.client_id,
                                            name: selected.name,
                                            address: selected.address,
                                            brand: selected.brand ?? "",
                                            contact_person: null,
                                        },
                                    });
                                }}
                            />
                        </SkeletonLoader>
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="client-brand">
                            Brand
                        </Label>
                        <Input
                            id="client-brand"
                            disabled={!client}
                            value={client?.brand ?? ""}
                            onChange={event =>
                                updateClient({
                                    brand: event.target.value,
                                })
                            }
                        />
                    </div>
                    {client && (
                        <>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="client-address">
                                    Address
                                </Label>
                                <Input
                                    id="client-address"
                                    value={client.address}
                                    onChange={event =>
                                        updateClient({
                                            address: event.target.value,
                                        })
                                    }
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {client && (
                <>
                    <hr className="border-zinc-200" />

                    <ContactPersonSelector
                        key={client.id}
                        clientId={client.id}
                        selected={client.contact_person}
                        onSelect={contact =>
                            updateClient({
                                contact_person: contact,
                            })
                        }
                    />
                </>
            )}
        </section>
    );
}

interface ContactPersonSelectorProps {
    clientId: number;
    selected: ConformeContactPerson | null;
    onSelect: (contact: ConformeContactPerson | null) => void;
}

function ContactPersonSelector({
    clientId,
    selected,
    onSelect,
}: ContactPersonSelectorProps) {
    const {
        data: clientDetails,
        isLoading,
    } = useClient(clientId);

    const [query, setQuery] = useState("");
    const [mode, setMode] = useState<"add" | "edit" | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [saveToClient, setSaveToClient] = useState(false);
    const [newContact, setNewContact] = useState<NewContact>(emptyContact);

    const contacts = useMemo(() => {
        const items: ConformeContactPerson[] = (
            clientDetails?.contact_persons ?? []
        ).map(contact => ({
            ...contact,
            action: "none",
            save_to_client: false,
        }));

        if (selected) {
            const index = items.findIndex(
                contact => contact.ID === selected.ID
            );

            if (index >= 0) {
                items[index] = selected;
            } else {
                items.unshift(selected);
            }
        }

        return items.sort((a, b) => {
            const selectedOrder =
                Number(b.ID === selected?.ID) -
                Number(a.ID === selected?.ID);

            if (selectedOrder !== 0) return selectedOrder;

            return (
                Number(Boolean(b.is_primary)) -
                Number(Boolean(a.is_primary))
            );
        });
    }, [clientDetails?.contact_persons, selected]);

    const filteredContacts = useMemo(() => {
        const search = query.trim().toLowerCase();

        if (!search) return contacts;

        return contacts.filter(contact =>
            [
                contact.name,
                contact.designation,
                contact.email_address,
                contact.contact_number,
            ].some(value =>
                value?.toLowerCase().includes(search)
            )
        );
    }, [contacts, query]);

    const isValid =
        Boolean(newContact.name.trim()) &&
        Boolean(newContact.designation.trim());

    const resetForm = () => {
        setMode(null);
        setEditingId(null);
        setSaveToClient(false);
        setNewContact(emptyContact());
    };

    const openAddForm = () => {
        resetForm();
        setMode("add");
    };

    const openEditForm = (contact: ConformeContactPerson) => {
        setEditingId(contact.ID);

        setNewContact({
            name: contact.name,
            designation: contact.designation,
            contact_number: contact.contact_number,
            email_address: contact.email_address,
            birthday: contact.birthday,
            is_primary: contact.is_primary,
            source: contact.source,
        });

        setSaveToClient(contact.save_to_client);
        setMode("edit");
    };

    const submitContact = () => {
        if (!isValid || !mode) return;

        const isExistingContact =
            mode === "edit" && editingId !== null && editingId > 0;

        const contact: ConformeContactPerson = {
            ...newContact,
            name: newContact.name.trim(),
            designation: newContact.designation.trim(),
            ID: isExistingContact ? (editingId ?? 0) : 0,
            client_id: clientId,
            action: isExistingContact ? "update" : "create",
            save_to_client: saveToClient,
        };

        onSelect(contact);
        setQuery("");
        resetForm();
    };

    return (
        <div className="space-y-4">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-semibold text-zinc-900">
                        Contact person
                    </h2>
                    <p className="text-sm text-zinc-500">
                        Select a representative for this request.
                    </p>
                </div>

                {!mode && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1.5 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                        onClick={openAddForm}
                    >
                        <Plus className="size-4" />
                        Add contact
                    </Button>
                )}
            </div>

            {mode ? (
                <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">

                    <div>
                        <h3 className="text-sm font-semibold text-zinc-900">
                            {mode === "add"
                                ? "New contact person"
                                : "Edit contact person"}
                        </h3>
                        <p className="text-xs text-zinc-500">
                            Name and designation are required.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {contactFields.map(field => (
                            <div
                                key={field.key}
                                className="grid gap-1.5"
                            >
                                <Label htmlFor={`contact-${field.key}`}>
                                    {field.label}
                                    {field.required && (
                                        <span className="ml-1 text-red-500">
                                            *
                                        </span>
                                    )}
                                </Label>

                                <Input
                                    id={`contact-${field.key}`}
                                    type={field.type}
                                    className="bg-white"
                                    value={newContact[field.key] ?? ""}
                                    onChange={event =>
                                        setNewContact(previous => ({
                                            ...previous,
                                            [field.key]: event.target.value,
                                        }))
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                        <Checkbox
                            checked={saveToClient}
                            onCheckedChange={checked =>
                                setSaveToClient(checked === true)
                            }
                            className="mt-0.5"
                        />

                        <div>
                            <p className="text-sm font-medium text-zinc-800">
                                Save to client records
                            </p>
                            <p className="text-xs text-zinc-500">
                                Save these contact details to the client records when you submit the request.
                            </p>
                        </div>
                    </label>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={resetForm}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            className="bg-blue-600 text-white hover:bg-blue-700"
                            disabled={!isValid}
                            onClick={submitContact}
                        >Use Contact</Button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Only show search when necessary */}
                    {(contacts.length > 3 || query.length > 0) && (
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />

                            <Input
                                aria-label="Search contact persons"
                                placeholder="Search contact persons..."
                                value={query}
                                onChange={event =>
                                    setQuery(event.target.value)
                                }
                                className="pl-9"
                            />
                        </div>
                    )}

                    {isLoading && contacts.length === 0 ? (
                        <div className="grid gap-2">
                            {[0, 1].map(index => (
                                <div
                                    key={index}
                                    className="h-24 animate-pulse rounded-xl bg-zinc-100"
                                />
                            ))}
                        </div>
                    ) : filteredContacts.length > 0 ? (
                        <div className="grid max-h-80 gap-2 overflow-y-auto p-0.5">
                            {filteredContacts.map(contact => (
                                <ContactCard
                                    key={contact.ID}
                                    contact={contact}
                                    isSelected={
                                        selected?.ID === contact.ID
                                    }
                                    onSelect={() => {
                                        onSelect(contact);
                                        setQuery("");
                                    }}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
                            <div className="rounded-full bg-zinc-100 p-3">
                                <Users className="size-5 text-zinc-400" />
                            </div>

                            <p className="text-sm font-medium text-zinc-700">
                                {query
                                    ? "No matching contacts"
                                    : "No contact persons yet"}
                            </p>

                            <p className="text-xs text-zinc-500">
                                {query
                                    ? "Try a different search."
                                    : "Add a contact person to get started."}
                            </p>

                            {!query && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={openAddForm}
                                >
                                    <Plus className="mr-1 size-4" />
                                    Add contact
                                </Button>
                            )}
                        </div>
                    )}

                    {selected && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-600">
                                <Check className="size-4" />
                                Contact selected
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                                    onClick={() => openEditForm(selected)}
                                >
                                    <Pencil className="size-3.5" />
                                    Edit contact
                                </button>

                                <button
                                    type="button"
                                    className="text-xs text-zinc-500 hover:text-red-600"
                                    onClick={() => {
                                        onSelect(null);
                                        setQuery("");
                                    }}
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

interface ContactCardProps {
    contact: ConformeContactPerson;
    isSelected: boolean;
    onSelect: () => void;
}

function ContactCard({
    contact,
    isSelected,
    onSelect,
}: ContactCardProps) {
    return (
        <button
            type="button"
            aria-pressed={isSelected}
            onClick={onSelect}
            className={`
                flex w-full items-start gap-3 rounded-xl
                border p-3 text-left transition-colors
                focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-blue-500
                ${isSelected
                    ? "border-blue-500 bg-blue-50"
                    : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                }
            `}
        >
            <div
                className={`
                    flex size-10 shrink-0 items-center
                    justify-center rounded-lg
                    ${isSelected
                        ? "bg-blue-100 text-blue-600"
                        : "bg-zinc-100 text-zinc-500"
                    }
                `}
            >
                <UserRound className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words text-sm font-semibold text-zinc-900">
                        {contact.name}
                    </p>

                    {Boolean(contact.is_primary) && (
                        <span className="rounded-md bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                            Primary
                        </span>
                    )}

                    {contact.action !== "none" && (
                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${contact.save_to_client
                            ? "bg-blue-100 text-blue-700"
                            : "bg-amber-100 text-amber-700"
                            }`}>
                            {contact.save_to_client
                                ? "Save on submission"
                                : "Request only"}
                        </span>
                    )}
                </div>

                <p className="text-xs text-zinc-500">
                    {contact.designation}
                </p>

                {(contact.email_address || contact.contact_number) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                        {contact.email_address && (
                            <span className="flex min-w-0 items-center gap-1.5 text-xs text-zinc-500">
                                <Mail className="size-3.5 shrink-0" />
                                <span className="break-all">
                                    {contact.email_address}
                                </span>
                            </span>
                        )}

                        {contact.contact_number && (
                            <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                                <Phone className="size-3.5 shrink-0" />
                                {contact.contact_number}
                            </span>
                        )}
                    </div>
                )}
            </div>

            <div
                className={`
                    mt-1 flex size-5 shrink-0 items-center
                    justify-center rounded-full border
                    ${isSelected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-zinc-300 bg-white"
                    }
                `}
            >
                {isSelected && <Check className="size-3" />}
            </div>
        </button>
    );
}

export default ClientStep;
