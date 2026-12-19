import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ConformeCart, SiteRow } from '@/interfaces/requests.interface'
import { ArrowRight, ChevronsUp, MapPinIcon, SignpostBig, Trash2Icon } from 'lucide-react';
import CampaignDatePicker, { getBillingCycle } from './campaign-picker';
import { DatePicker } from '@/components/ui/datepicker';
import { addDays, isSameDay, startOfDay } from 'date-fns';
import InputNumber from '@/components/ui/number-input';
import { formatAmount } from '@/lib/format';
import { cn, getAddOnTotal, getCost, getMonthlyDuration, getSiteInstallationCost, getSiteMaterial, getTotalChargeables, getTotalGivenRate, getTotalSiteSRP } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';

interface SiteFormProps {
    placement: SiteRow & { type: "static" };
    values: ConformeCart;
    onChange: (values: Partial<ConformeCart>) => void;
}
function SiteForm({ placement, values, onChange }: SiteFormProps) {
    const site = placement.site;

    const [showBreakdown, setShowBreakdown] = useState(true)

    const applyToAll = () => {
        const dates = placement.date;
        const cycle = getBillingCycle(dates.from, dates.to);

        console.log(cycle);
        if (!cycle) return;

        onChange({
            sites: values.sites.map(item => {
                const siteDates = item.date;
                let date = dates;

                if (!isSameDay(startOfDay(dates.from), startOfDay(siteDates.from))) {
                    date = {
                        from: siteDates.from,
                        to: addDays(siteDates.from, cycle.totalDays - 1)
                    }
                }

                return {
                    ...item,
                    date
                }
            }),
            leds: values.leds.map(item => {
                const siteDates = item.date;
                let date = dates;

                if (!isSameDay(startOfDay(dates.from), startOfDay(siteDates.from))) {
                    date = {
                        from: siteDates.from,
                        to: addDays(siteDates.from, cycle.totalDays - 1)
                    }
                }

                return {
                    ...item,
                    date
                }
            })
        })
    }

    const updateFields = (fields: Partial<SiteRow>) => {
        onChange({
            sites: values.sites.map(item => item.site.site_code === site.site_code ? {
                ...item,
                ...fields
            } : item)
        })
    }

    const addOnTotal = getAddOnTotal(placement);
    const monthDifference = useMemo(() => getMonthlyDuration(placement.date.from, placement.date.to), [placement.date]);

    const monthlyPackageRate = Number(placement.package_rate) // getTotalGivenRate(Number(item.package_rate), item);
    const totalChargeables = getTotalChargeables(placement);
    const totalPackageRate = getTotalGivenRate(monthlyPackageRate * monthDifference, placement);
    const totalNetAmount = totalPackageRate - addOnTotal;
    const srpTotal = getTotalSiteSRP(placement, monthDifference) + addOnTotal;
    const margin = totalPackageRate - srpTotal;
    return (
        <div className='group relative min-h-0 shrink-0 flex flex-col gap-3'>
            <header className="p-4 rounded-xl grid grid-cols-[1fr_auto] items-center gap-2 bg-main-400 w-full">
                <div className="flex items-center gap-2">
                    <h1 className="font-semibold text-white">{site.site_code}</h1>
                    <Badge className="rounded-full bg-white/20">{site.size}</Badge>
                </div>
                <div className='text-white/80 flex gap-2 text-xs col-span-1 row-[2/3]'>
                    <div className='flex items-center gap-2'>
                        <MapPinIcon size={16} />
                        <span>{site.address}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                        <SignpostBig size={16} />
                        <span>{site.board_facing}</span>
                    </div>
                </div>
                <Button type='button' onClick={() => onChange({
                    sites: values.sites.filter(item => item.site.site_code !== site.site_code)
                })} size="icon" variant="destructive" className='transition-all ease-out opacity-0 group-hover:opacity-100 col-[2/3] row-[1/3] rounded-lg'>
                    <Trash2Icon />
                </Button>
            </header>
            <main className='grid gap-3'>
                <section className='flex flex-col gap-2 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 items-center'>
                        <Label>Campaign Period</Label>
                        <Button type='button' onClick={applyToAll} className='h-7 text-[0.65rem]' variant="outline" size="sm">Apply to All</Button>
                    </header>
                    <div className='grid grid-cols-[1fr_auto] gap-4'>
                        <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-4'>
                            <DatePicker date={placement.date.from} className='rounded-lg' min={addDays(new Date(site.end_date ?? new Date()), 1)} onDateChange={(date) => {
                                if (!date) return;
                                updateFields({
                                    date: {
                                        ...placement.date,
                                        from: date,
                                    }
                                })
                            }} />
                            <ArrowRight size={16} />
                            <DatePicker date={placement.date.to} className='rounded-lg' onDateChange={(date) => {
                                if (!date) return;

                                updateFields({
                                    date: {
                                        ...placement.date,
                                        to: date,
                                    }
                                })
                            }} />
                        </div>
                        <CampaignDatePicker value={placement.date} onChange={(date) => {
                            if (!date) return;
                            onChange({
                                sites: values.sites.map(item => item.site.site_code === site.site_code ? {
                                    ...item, date: {
                                        from: date.from!,
                                        to: date.to!
                                    }
                                } : item)
                            })
                        }} min={addDays(new Date(site.end_date ?? new Date()), 1)} />
                    </div>
                </section>
                <section className='flex flex-col gap-2 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 items-center'>
                        <Label>Monthly Rate</Label>
                    </header>
                    <main className='grid grid-cols-2 gap-3'>
                        <InputNumber value={placement.package_rate} onChange={(e) => {
                            updateFields({ package_rate: e.target.value })
                        }} />
                        <InputNumber className='placeholder:text-[0.65rem]' placeholder='Offerred rate (optional, for rate card display only.)' value={placement.offered_rate} onChange={(e) => {
                            updateFields({ offered_rate: e.target.value })
                        }} />
                    </main>
                </section>
                <section className='flex flex-col gap-2 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 items-center justify-between'>
                        <Label>Installation and Dismantling (SRP:  {formatAmount(getSiteInstallationCost(placement.site.size, placement.site.region))})</Label>
                        <span className='text-xs font-semibold text-slate-500'>Free QTY: On top of the standard free installation and dismantling</span>
                    </header>
                    <main className='grid grid-cols-2 gap-9'>
                        <section className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">

                            {/* Paid quantity */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Paid Qty
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.installation.paid}
                                    isMoney={false}
                                    onChange={(e) =>
                                        updateFields({
                                            installation: {
                                                ...placement.installation,
                                                paid: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Rate */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Rate
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.installation.cost}
                                    disabled={placement.installation.paid === 0}
                                    onChange={(e) =>
                                        updateFields({
                                            installation: {
                                                ...placement.installation,
                                                cost: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Calculated value */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Value
                                </Label>
                                <div className="flex h-9 items-center justify-end rounded-md border border-zinc-200 bg-slate-100 px-3">
                                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-800">
                                        {formatAmount(
                                            placement.installation.cost *
                                            placement.installation.paid
                                        )}
                                    </span>
                                </div>
                            </div>

                        </section>
                        <section className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">

                            {/* Paid quantity */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Free Qty
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.installation.free}
                                    isMoney={false}
                                    onChange={(e) =>
                                        updateFields({
                                            installation: {
                                                ...placement.installation,
                                                free: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Calculated value */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Value
                                </Label>
                                <div className="flex h-9 items-center justify-end rounded-md border border-zinc-200 bg-slate-100 px-3">
                                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-800">
                                        {formatAmount(getSiteInstallationCost(placement.site.size, placement.site.region) * placement.installation.free)}
                                    </span>
                                </div>
                            </div>

                        </section>
                    </main>
                </section>
                <section className='flex flex-col gap-2 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 items-center justify-between'>
                        <Label>Material Printing (SRP per sqft:  {formatAmount(getCost(placement.site.site_code))})</Label>
                    </header>
                    <main className='grid grid-cols-2 gap-9'>
                        <section className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">

                            {/* Paid quantity */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Paid Qty
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.material.paid}
                                    isMoney={false}
                                    onChange={(e) =>
                                        updateFields({
                                            material: {
                                                ...placement.material,
                                                paid: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Rate */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Rate per sqft
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.material.cost}
                                    disabled={placement.material.paid === 0}
                                    onChange={(e) =>
                                        updateFields({
                                            material: {
                                                ...placement.material,
                                                cost: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Calculated value */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Value
                                </Label>
                                <div className="flex h-9 items-center justify-end rounded-md border border-zinc-200 bg-slate-100 px-3">
                                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-800">
                                        {formatAmount(getSiteMaterial(placement.site.size, placement.site.site_code, placement.material.cost) * placement.material.paid)}
                                    </span>
                                </div>
                            </div>

                        </section>
                        <section className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">

                            {/* Paid quantity */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Free Qty
                                </Label>
                                <InputNumber
                                    groupClassName="w-full"
                                    value={placement.material.free}
                                    isMoney={false}
                                    onChange={(e) =>
                                        updateFields({
                                            material: {
                                                ...placement.material,
                                                free: Number(e.target.value)
                                            }
                                        })
                                    }
                                />
                            </div>

                            {/* Calculated value */}
                            <div className="grid min-w-0 gap-1.5">
                                <Label className="text-xs text-zinc-500">
                                    Value
                                </Label>
                                <div className="flex h-9 items-center justify-end rounded-md border border-zinc-200 bg-slate-100 px-3">
                                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-800">
                                        {formatAmount(getSiteMaterial(placement.site.size, placement.site.site_code) * placement.material.free)}
                                    </span>
                                </div>
                            </div>
                        </section>

                    </main>
                </section>
                <div className="rounded-lg border p-3 relative bg-white flex flex-col gap-2">
                    <Label>Package Total</Label>
                    <Button type="button" onClick={() => setShowBreakdown(prev => !prev)} className="absolute h-5 -top-3 left-1/2 -translate-x-1/2" variant="outline" size="icon">
                        <ChevronsUp className={cn("transition-all ", showBreakdown ? "rotate-180" : "rotate-0")} />
                    </Button>
                    <AnimatePresence initial={false}>
                        {showBreakdown && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{
                                    duration: 0.2,
                                    ease: "easeInOut",
                                }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="">
                                            SRP
                                        </span>
                                        <span>{formatAmount(srpTotal)}</span>
                                    </div>
                                    <hr />
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="">
                                            Rental
                                        </span>
                                        <span>
                                            {formatAmount(monthlyPackageRate * monthDifference)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="">
                                            Billable Add-ons
                                        </span>
                                        <span>
                                            {formatAmount(totalChargeables)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="">
                                            Included Add-ons
                                        </span>
                                        <span className='text-red-400'>
                                            {formatAmount(addOnTotal)}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <div className='flex flex-col gap-1'>
                        <div className={cn("transition-all", showBreakdown ? "my-1 border-t" : "")} />
                        <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-1">
                                <span>Internal Contract Value</span>
                            </div>
                            <span className='text-sm'>
                                {formatAmount(totalNetAmount)}
                            </span>
                        </div>
                        <div className='flex justify-between items-center'>
                            <p className="text-xs ">
                                SRP Variance
                            </p>

                            <Badge
                                variant="secondary"
                                className={cn(
                                    "mt-1 gap-1 font-medium",
                                    margin >= 0
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                        : "bg-red-200 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                )}
                            >
                                {margin >= 0 ? ("+") : ("")}
                                {formatAmount(margin)}
                            </Badge>
                        </div>
                        <div className={cn("transition-all", showBreakdown ? "my-2 border-t" : "")} />
                        <div className='flex justify-between items-center'>
                            <p className="text-xs ">
                                Contract Amount
                            </p>
                            <p className="text-xl font-semibold tracking-tight">
                                {formatAmount(totalPackageRate)}
                            </p>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    )
}

export default SiteForm