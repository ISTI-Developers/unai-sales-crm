
import { Section } from '@/pages/clientTagging/create'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Plus, Trash2 } from 'lucide-react'
import { useSources } from '@/hooks/useClientOptions'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

function ContactSection({ client, setClient }: Section) {
    const { data: source = [] } = useSources();
    const updateContact = (
        index: number,
        field: keyof typeof client.contact_persons[number],
        value: string | boolean
    ) => {
        setClient(prev => ({
            ...prev,
            contact_persons: prev.contact_persons.map((contact, i) =>
                i === index ? { ...contact, [field]: value } : contact
            )
        }))
    }

    const addContact = () => {
        setClient(prev => ({
            ...prev,
            contact_persons: [
                ...prev.contact_persons,
                {
                    name: '',
                    designation: '',
                    contact_number: '',
                    email_address: '',
                    source: '',
                    birthday: '',
                    is_primary: prev.contact_persons.length === 0,
                }
            ]
        }))
    }

    const removeContact = (index: number) => {
        setClient(prev => {
            const contacts = prev.contact_persons.filter((_, i) => i !== index)

            // Assign primary to the first remaining contact if the removed one was primary
            if (prev.contact_persons[index]?.is_primary && contacts.length > 0) {
                contacts[0].is_primary = true
            }

            return {
                ...prev,
                contact_persons: contacts
            }
        })
    }

    const setPrimary = (index: number) => {
        setClient(prev => ({
            ...prev,
            contact_persons: prev.contact_persons.map((contact, i) => ({
                ...contact,
                is_primary: i === index
            }))
        }))
    }

    return (
        <section className="container-layout space-y-2 overflow-hidden rounded-lg border">
            <header className="flex items-center justify-between border-b bg-zinc-100 p-4 px-6">
                <div>
                    <h3 className="font-semibold">Contact Persons Information</h3>
                    <p className="text-xs text-muted-foreground">
                        Add the client's contact persons.
                    </p>
                </div>

                <Button type="button" size="sm" onClick={addContact}>
                    <Plus className="mr-1 size-4" />
                    Add Contact
                </Button>
            </header>

            <main className="space-y-4 p-4 px-6 pb-6">
                {client.contact_persons.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center">
                        <p className="text-sm text-muted-foreground">
                            No contact persons added yet.
                        </p>
                        <Button type="button" variant="outline" size="sm" onClick={addContact}>
                            <Plus className="mr-1 size-4" />
                            Add first contact
                        </Button>
                    </div>
                ) : (
                    client.contact_persons.map((contact, index) => (
                        <div key={index} className="space-y-4 rounded-lg border p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-semibold">
                                        Contact Person {index + 1}
                                    </h4>
                                    {contact.is_primary && (
                                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                            Primary
                                        </span>
                                    )}
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-300 hover:text-red-300"
                                    onClick={() => removeContact(index)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>
                                        Name <span className="text-red-300">*</span>
                                    </Label>
                                    <Input
                                        value={contact.name}
                                        placeholder="Full name"
                                        onChange={e => updateContact(index, 'name', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>
                                        Designation <span className="text-red-300">*</span>
                                    </Label>
                                    <Input
                                        value={contact.designation}
                                        placeholder="e.g. Marketing Manager"
                                        onChange={e => updateContact(index, 'designation', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Contact Number</Label>
                                    <Input
                                        value={contact.contact_number}
                                        placeholder="Contact number"
                                        onChange={e => updateContact(index, 'contact_number', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Email Address</Label>
                                    <Input
                                        type="email"
                                        value={contact.email_address}
                                        placeholder="email@example.com"
                                        onChange={e => updateContact(index, 'email_address', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Source</Label>
                                    <Select
                                        value={contact.source}
                                        onValueChange={(value) => updateContact(index, "source", value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select source" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {source
                                                .filter((option) => option.misc_id !== 0)
                                                .map((option) => {
                                                    return (
                                                        <SelectItem
                                                            key={`source_${option.misc_id}`}
                                                            value={option.name}
                                                            className="capitalize"
                                                        >
                                                            {option.name}
                                                        </SelectItem>
                                                    );
                                                })}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Birthday</Label>
                                    <Input
                                        type="date"
                                        value={contact.birthday}
                                        onChange={e => updateContact(index, 'birthday', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="border-t pt-3">
                                <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
                                    <input
                                        type="radio"
                                        name="primary-contact"
                                        checked={contact.is_primary}
                                        onChange={() => setPrimary(index)}
                                        className="accent-primary"
                                    />
                                    Set as primary contact
                                </label>
                            </div>
                        </div>
                    ))
                )}
            </main>
        </section>
    )
}

export default ContactSection
