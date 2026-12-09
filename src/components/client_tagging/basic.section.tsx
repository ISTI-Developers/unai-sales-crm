import { Section } from '@/pages/clientTagging/create'
import ClientNameField from '../clients/name.client'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { useAllClientOptions } from '@/hooks/useClientOptions'
import { ClientOptions } from '@/interfaces/client.interface'
import { capitalize } from '@/lib/utils'
import { List } from '@/interfaces'
import { useMediums } from '@/hooks/useMediums'
import { MultiComboBox } from '../multicombobox'
import { useClients } from '@/hooks/useClients'


function BasicSection({ client, setClient }: Section) {
    const { data: mediums = [] } = useMediums();
    const { data: clients = [] } = useClients();
    const clientOptions = useAllClientOptions();

    const handleClientChange = (name: string) => {
        const clientDetails = clients.find(client => client.name === name);
        if (!clientDetails) {
            setClient(prev => ({ ...prev, name, source: "new", source_id: null, brand: "", industry: null, mediums: [] }))
            return;
        }

        setClient(prev => ({
            ...prev,
            source: "pool",
            source_id: clientDetails.client_id,
            name: clientDetails.name,
            brand: clientDetails.brand ?? "",
            industry: clientDetails.industry ?? null,
            mediums: clientDetails.mediums.map(medium => ({
                id: String(medium.medium_id),
                label: medium.name,
                value: medium.name
            })),
        }))
    }
    const getOptions = (id: string) => {
        const clientOption = clientOptions[id as keyof typeof clientOptions];

        if (clientOption) {
            return (clientOption as ClientOptions[]).map(item => {
                return {
                    id: item.misc_id,
                    name: item.name
                }
            })
        }

        return []
    }

    const mediumOptions = mediums.filter(option => option.ID !== 0).map((medium) => ({
        id: String(medium.ID),
        label: medium.name,
        value: medium.name,
    }))
    const updateMedium = (id: number) => {
        if (!mediums) return;

        setClient((prev) => {
            if (!prev) return prev;
            // Ensure mediums is always List[]
            const prevMediums = prev.mediums as List[];
            const isSelected = prevMediums.some((medium) => medium.id === String(id));

            const updatedMediums = isSelected
                ? prevMediums.filter((medium) => medium.id !== String(id))
                : [
                    ...prevMediums,
                    {
                        id: String(id),
                        label: mediums.find((option) => option.ID === id)?.name ?? "",
                        value: mediums.find((option) => option.ID === id)?.name ?? "",
                    },
                ];

            return {
                ...prev,
                mediums: updatedMediums,
            };
        });
    };

    const onSelectChange = (value: string, id: string) => {
        const options = getOptions(id);

        setClient(prev => {
            if (!prev) return prev;
            return {
                ...prev,
                [id as keyof typeof prev]: options.find(opt => opt.name === value)?.id ?? null
            }
        })
    }

    const selectedIndustry = getOptions("industry").find(opt => opt.id === client.industry)?.name ?? "";
    const selectedType = getOptions("type").find(opt => opt.id === client.type)?.name ?? "";
    const selectedStatus = getOptions("status").find(opt => opt.id === client.status)?.name ?? "";

    return (
        <section className='container-layout space-y-2 border rounded-lg overflow-hidden'>
            <header className="flex items-center justify-between border-b bg-zinc-100 p-4 px-6">
                <div>
                    <h3 className="font-semibold">Basic Information</h3>
                    <p className="text-xs text-muted-foreground">
                        Transfer a POOL client to you or enter new client details.
                    </p>
                </div>
            </header>
            <main className='space-y-4 p-4 px-6 pb-4'>
                <div>
                    <Label>Name  <span className="text-red-300">*</span></Label>
                    <ClientNameField poolOnly name={client.name} setName={handleClientChange} />
                </div>
                <div className='grid md:grid-cols-2 gap-4'>
                    <div>
                        <Label htmlFor='brand'>Brand  <span className="text-red-300">*</span></Label>
                        <Input id='brand' value={client.brand} onChange={(e) => setClient(prev => ({ ...prev, brand: e.target.value }))} />
                    </div>
                    <div>
                        <Label htmlFor='address'>Address  <span className="text-red-300">*</span></Label>
                        <Input id='address' value={client.address} onChange={(e) => setClient(prev => ({ ...prev, address: e.target.value }))} />
                    </div>
                </div>
            </main>
            <footer className='p-6 pt-4 grid md:grid-cols-2 gap-4 border-t'>
                <SelectField options={getOptions("industry")} value={selectedIndustry} onChange={onSelectChange} disabled={false} id='industry' required />
                <SelectField options={getOptions("type")} value={selectedType} onChange={onSelectChange} disabled={false} id='type' required />
                <SelectField options={getOptions("status")} value={selectedStatus} onChange={onSelectChange} disabled={false} id='status' required />
                <MediumField options={mediumOptions} mediums={client.mediums as List[]}
                    updateMedium={updateMedium} />
            </footer>
        </section>
    )
}
type Option = { id: number; name: string }
const SelectField = ({ id, value, onChange, options, disabled, required }: { id: string; value: string; required?: boolean; onChange: (value: string, id: string) => void; disabled: boolean, options: Option[] }) => {
    return <div className='pb-2'>
        <Label htmlFor={id}>{capitalize(id)}  <span className="text-red-300">*</span></Label>
        <Select
            value={value}
            disabled={disabled}
            required={required}
            onValueChange={(value) => onChange(value, id)}>
            <SelectTrigger id={id}>
                <SelectValue placeholder={`Select ${id.replace(/_/g, " ")}`} />
            </SelectTrigger>
            <SelectContent>
                {options
                    .filter((option) => option.id !== 0)
                    .map((option) => {
                        return (
                            <SelectItem
                                key={`${id}_${option.id}`}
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
}

const MediumField = ({
    options,
    mediums,
    updateMedium,
}: {
    options: List[]
    mediums: List[];
    updateMedium: (id: number) => void;
}) => {
    return (
        <div>
            <Label>Mediums  <span className="text-red-300">*</span></Label>
            <MultiComboBox
                title="mediums"
                value={mediums as List[]}
                list={options}
                setValue={(id) => updateMedium(Number(id))}
            />
        </div>
    );
};

export default BasicSection