import { ConformeCart, LEDSiteRow } from "@/interfaces/requests.interface";
import CampaignDatePicker, { getBillingCycle } from "./campaign-picker";
import { addDays, isSameDay, startOfDay } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, MapPinIcon, SignpostBig, Trash2Icon, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/datepicker";
import InputNumber from "@/components/ui/number-input";
import { Switch } from "@/components/ui/switch";
import PricingMethodToggle from "./pricing-method-toggle";
import { formatAmount } from "@/lib/format";
import { cn, getDurationInDays } from "@/lib/utils";
import { useMemo } from "react";

interface SiteFormProps {
    placement: LEDSiteRow & { type: "led" };
    values: ConformeCart;
    onChange: (values: Partial<ConformeCart>) => void;
}
function LEDForm({ placement, values, onChange }: SiteFormProps) {
    const led = placement.site

    const updateFields = (fields: Partial<LEDSiteRow>) => {
        onChange({
            leds: values.leds.map(item => item.site.site_code === led.site_code ? {
                ...item,
                ...fields
            } : item)
        })
    }

    const applyToAll = () => {
        const dates = placement.date;
        const cycle = getBillingCycle(dates.from, dates.to);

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

    const days = useMemo(() => getDurationInDays(placement.date.from, placement.date.to), [placement.date]);

    const srp = Number(placement.srp);
    const spotsRate = Number(placement.spots_rate);
    const packageRate = Number(placement.package_rate);
    const spotsCount = Number(placement.spots_count);
    const pricingMethod = placement.pricing_method;

    const hasPackageRate = pricingMethod === "budget";
    const isFree = placement.is_free;

    const packageRateSpots = Math.floor(packageRate / (isFree ? srp : spotsRate) / days);
    // const maxSpotsForPackageRate = hasPackageRate ? Math.floor(packageRate / srp / days) : spotsCount;

    const spots = hasPackageRate ? packageRateSpots : spotsCount;

    let srpTotal = srp * spots * days;
    let contractAmount = hasPackageRate ? packageRate : (isFree ? srp : spotsRate) * spots * days;
    if (isFree) {
        srpTotal = hasPackageRate ? packageRate : contractAmount;
        contractAmount = 0;
    }

    const srpVariance = contractAmount - srpTotal;
    return (
        <div className='group relative min-h-0 shrink-0 flex flex-col gap-3'>
            <header className="p-4 rounded-xl grid grid-cols-[1fr_auto] items-center gap-2 bg-main-400 w-full">
                <div className="flex items-center gap-2">
                    <h1 className="font-semibold text-white">{led.site_code}</h1>
                    <Badge className="rounded-full bg-white/20">{led.size}</Badge>
                </div>
                <div className='text-white/80 flex flex-wrap gap-2 text-xs col-span-1 row-[2/3]'>
                    <div className='flex items-center gap-2'>
                        <MapPinIcon size={16} />
                        <span>{led.address}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                        <SignpostBig size={16} />
                        <span>{led.board_facing}</span>
                    </div>
                </div>
                <Button type='button' onClick={() => onChange({
                    leds: values.leds.filter(item => item.site.site_code !== led.site_code)
                })} size="icon" variant="destructive" className='transition-all ease-out opacity-0 group-hover:opacity-100 col-[2/3] row-[1/3] rounded-lg'>
                    <Trash2Icon />
                </Button>
            </header>
            <main className="grid gap-3">
                <section className='flex flex-col gap-2 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 items-center'>
                        <Label>Campaign Period</Label>
                        <Button type='button' onClick={applyToAll} className='h-7 text-[0.65rem]' variant="outline" size="sm">Apply to All</Button>
                    </header>
                    <div className='grid grid-cols-[1fr_auto] gap-4'>
                        <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-4'>
                            <DatePicker date={placement.date.from} className="rounded-lg" min={addDays(new Date(led.end_date ?? new Date()), 1)} onDateChange={(date) => {
                                if (!date) return;
                                updateFields({
                                    date: {
                                        ...placement.date,
                                        from: date,
                                    }
                                })
                            }} />
                            <ArrowRight size={16} />
                            <DatePicker date={placement.date.to} className="rounded-lg" onDateChange={(date) => {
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
                                leds: values.leds.map(item => item.site.site_code === led.site_code ? {
                                    ...item, date: {
                                        from: date.from!,
                                        to: date.to!
                                    }
                                } : item)
                            })
                        }} min={addDays(new Date(led.end_date ?? new Date()), 1)} />
                    </div>
                </section>
                <section className='flex flex-col gap-4 bg-blue-50 p-4 rounded-xl'>
                    <header className='flex gap-2 w-full flex-col'>
                        <div className="flex justify-between items-center">
                            <Label>Pricing Configuration</Label>
                            <div className="flex items-center gap-4">
                                <Switch checked={placement.is_free} onCheckedChange={(checked) => updateFields({
                                    is_free: checked
                                })} />
                                <Label>Free Placement</Label>
                            </div>
                        </div>
                        <div>
                            <PricingMethodToggle
                                value={placement.pricing_method}
                                onChange={(value) =>
                                    updateFields({ pricing_method: value, ...(value === "budget" ? { spots_count: 0 } : { package_rate: "0" }) })
                                }
                            />
                        </div>
                    </header>
                    <main className='grid grid-cols-2 gap-3'>
                        {placement.pricing_method === "spots" ?
                            <div>
                                <Label>Daily Spots</Label>
                                <InputNumber value={placement.spots_count} max={placement.site.spots_count} isMoney={false} onChange={(e) => {
                                    updateFields({ spots_count: Number(e.target.value), package_rate: "0" })
                                }} />
                                <div className="flex items-center gap-1 text-[11px]">
                                    <span className="">
                                        Maximum Spots:
                                    </span>
                                    <span className="font-medium ">
                                        {placement.site.spots_count}
                                    </span>
                                </div>
                            </div>
                            : <div>
                                <Label>Total Contract Budget</Label>
                                <InputNumber value={placement.package_rate} onChange={(e) => {
                                    updateFields({ package_rate: e.target.value, spots_count: 0 })
                                }} />
                                <div className="flex items-center gap-1 text-[11px]">
                                    <span className="">
                                        Maximum Spots:
                                    </span>
                                    <span className="font-medium ">
                                        {placement.site.spots_count}
                                    </span>
                                </div>
                            </div>}
                        <div>
                            <Label>Spots Rate</Label>
                            <InputNumber disabled={isFree} value={placement.spots_rate} onChange={(e) => {
                                updateFields({ spots_rate: e.target.value })
                            }} />
                            <div className="flex items-center gap-1 text-[11px]">
                                <span className="">
                                    Floor Rate:
                                </span>
                                <span className="font-medium ">
                                    {`${formatAmount(placement.site.price)}`}
                                </span>
                                <span className="">
                                    SRP:
                                </span>
                                <span className="font-medium ">
                                    {`${formatAmount(srp)}`}
                                </span>
                            </div>
                        </div>
                    </main>
                    <footer className="bg-white p-4 rounded-xl grid grid-cols-3 gap-4 items-center">
                        <div className="flex items-center flex-col">
                            <Label className="text-slate-500 uppercase text-xs">Daily Spots</Label>
                            <p className="font-semibold pt-1">{spots}</p>
                        </div>
                        <div className="flex items-center flex-col">
                            <Label className="text-slate-500 uppercase text-xs">Total Spots</Label>
                            <p className="font-semibold pt-1">{spots * days}</p>
                        </div>
                        <div className="flex items-center flex-col">
                            <Label className="text-slate-500 uppercase text-xs">Contract Budget</Label>
                            <p className="font-semibold pt-1">{formatAmount(contractAmount)}</p>
                        </div>
                    </footer>
                </section>
                <div className="rounded-lg border p-3 relative bg-white">
                    <Label>Package Total</Label>
                    <div className="overflow-hidden" >
                        <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between text-xs">
                                <span>
                                    SRP Total
                                    <span className="ml-1 text-muted-foreground">
                                        ({days} days)
                                    </span>
                                </span>

                                <span>
                                    {formatAmount(srpTotal)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-xs">
                                <span>
                                    Given Rate
                                    <span className="ml-1 text-muted-foreground">
                                        ({days} days)
                                    </span>
                                </span>

                                <span>
                                    {formatAmount(contractAmount)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="my-3 border-t" />

                    <div className='flex justify-between items-center'>
                        <p className="text-xs ">
                            LED Package Value
                        </p>
                        <div className="flex items-center gap-2">
                            <p className="text-xl font-semibold tracking-tight">
                                {formatAmount(contractAmount)}
                            </p>
                            {contractAmount === 0 && <Badge className='bg-sky-100 text-sky-600 border-sky-400 mb-1'>FREE</Badge>}
                        </div>

                    </div>

                    <div className='flex justify-between items-center'>
                        <p className="text-xs ">
                            SRP Variance
                        </p>

                        <Badge
                            variant="secondary"
                            className={cn(
                                "mt-1 gap-1 font-medium",
                                srpVariance >= 0
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                    : "bg-red-200 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            )}
                        >
                            {srpVariance >= 0 ? (
                                <TrendingUp size={13} />
                            ) : (
                                <TrendingDown size={13} />
                            )}
                            {formatAmount(srpVariance)}
                        </Badge>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default LEDForm