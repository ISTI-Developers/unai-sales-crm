import { Section } from '@/pages/clientTagging/create'
import { Label } from '../ui/label'
import { useSalesUnits } from '@/hooks/useCompanies'
import { useAuth } from '@/providers/auth.provider'
import { useEffect, useMemo } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { SalesUnitMember } from '@/interfaces/user.interface'
import { MultiComboBox } from '../multicombobox'
import { List } from '@/interfaces'
import { Textarea } from '../ui/textarea'


function SalesSection({ client, setClient }: Section) {
    const { user } = useAuth();
    const { data: salesUnits } = useSalesUnits();

    const salesOptions = useMemo(() => {
        if (!salesUnits || !client || client.company === "" || !user) return [];

        const selectedSalesUnit = salesUnits.filter(unit => unit.company_id === user.company?.ID)

        if (!selectedSalesUnit) return [];

        return selectedSalesUnit.map(unit => {
            return {
                id: unit.sales_unit_id as number,
                name: unit.sales_unit_name
            }
        })
    }, [salesUnits, client, user])

    const accountOptions = useMemo(() => {
        if (!client || !salesUnits) return [];

        // Collect ALL users from ALL sales units
        const allUsers = salesUnits.flatMap(unit => [
            {
                user_id: unit.sales_unit_head?.user_id,
                full_name: unit.sales_unit_head?.full_name,
                sales_unit_name: unit.sales_unit_name,
            },
            ...(unit.sales_unit_members as SalesUnitMember[]).map(member => ({
                user_id: member.user_id,
                full_name: member.full_name,
                sales_unit_id: unit.sales_unit_id,
                sales_unit_name: unit.sales_unit_name,
            }))
        ]);

        // Split into selected vs others
        const selectedUsers = allUsers.filter(
            u => u.sales_unit_name === client.sales_unit
        );
        const otherUsers = allUsers.filter(
            u => u.sales_unit_name !== client.sales_unit
        );

        // Put selected unit's users first
        const orderedUsers = [...selectedUsers, ...otherUsers];

        // Map to dropdown option format
        return orderedUsers.map(user => ({
            id: String(user.user_id ?? ""),
            value: String(user.user_id ?? ""),
            label: user.full_name ?? "",
        }));
    }, [client, salesUnits]);

    const onMultiSelectChange = (id: string) => {
        const selected = accountOptions.find(option => option.id === id);
        if (!selected) return;

        setClient(prev => {
            if (!prev) return prev;

            const exists = (prev.account_executive as List[]).some(
                exec => exec.id === selected.id
            );

            return {
                ...prev,
                account_executive: exists
                    ? (prev.account_executive as List[]).filter(exec => exec.id !== selected.id) // remove
                    : [...((prev.account_executive as List[]) ?? []), selected] // add
            };
        });
    };

    useEffect(() => {
        if (!user) return;
        setClient(prev => ({
            ...prev,
            sales_unit: String(user.sales_unit?.unit_name ?? ""),
            account_executive: accountOptions.filter(account => account.id === String(user.ID))
        }))
    }, [user])


    return (
        <section className='container-layout space-y-2 border rounded-lg  overflow-hidden'>
            <header className="flex items-center justify-between border-b bg-zinc-100 p-4 px-6">
                <div>
                    <h3 className="font-semibold">Sales Information</h3>
                    <p className="text-xs text-muted-foreground">
                        Set the account manager/s that handles this client.
                    </p>
                </div>
            </header>
            <main className='p-4 px-6 pb-6 grid md:grid-cols-2 gap-4'>
                <div>
                    <Label>Sales Unit</Label>
                    <Select
                        value={client.sales_unit as string}
                        required
                        onValueChange={(value) => setClient(prev => ({
                            ...prev,
                            sales_unit: value
                        }))}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select sales unit" />
                        </SelectTrigger>
                        <SelectContent>
                            {salesOptions
                                .filter((option) => option.id !== 0)
                                .map((option) => {
                                    return (
                                        <SelectItem
                                            key={`su_${option.id}`}
                                            value={String(option.name)}
                                            className="capitalize"
                                        >
                                            {option.name}
                                        </SelectItem>
                                    );
                                })}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label>Account Manager/s  <span className="text-red-300">*</span></Label>
                    <MultiComboBox list={accountOptions} setValue={onMultiSelectChange} value={client.account_executive as List[]} title='account executives' />
                </div>
                <div className='md:col-span-2'>
                    <Label>Initial Transaction  <span className="text-red-300">*</span></Label>
                    <Textarea className='w-full resize-none' value={client.initial_transaction} required onChange={(e) => setClient(prev => ({ ...prev, initial_transaction: e.target.value }))} />
                </div>
            </main>
        </section>
    )
}

export default SalesSection