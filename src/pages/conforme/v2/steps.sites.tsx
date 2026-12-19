import { ConformeCart } from "@/interfaces/requests.interface";
import SitesPicker from "../sites-picker.conforme";
import LedPicker from "../led-picker";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowUp, CalendarIcon, MapPin, TagIcon, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { formatAmount } from "@/lib/format";
import { cn, getAddOnTotal, getDurationInDays, getMonthlyDuration, getTotalGivenRate, getTotalSiteSRP } from "@/lib/utils";
import SiteForm from "./form.site";
import { getBillingCycle } from "./campaign-picker";
import LEDForm from "./form.led";

interface SiteStepProps {
    values: ConformeCart;
    onChange: (values: Partial<ConformeCart>) => void;
}

function SiteStep({ values, onChange }: SiteStepProps) {
    const hasPlacements = values.sites.length > 0 || values.leds.length > 0;

    const placements = useMemo(() => {
        return [...values.sites.map(item => {
            return { ...item, type: "static" as const }
        }), ...values.leds.map(item => {
            return { ...item, type: "led" as const }
        })];
    }, [values.leds, values.sites])
    const placementItems = new Map(placements.map(placement => ([placement.site.site_code, placement])))
    const lastItem = placements[placements.length - 1]?.site.site_code ?? "";

    const [activeItem, setActiveItem] = useState(lastItem);
    const activePlacement = placementItems.get(activeItem)

    useEffect(() => {
        setActiveItem(lastItem);
    }, [lastItem, placements.length]);

    return (
        <section className="flex min-w-0 max-w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white">

            {/* Header */}
            <header className="flex shrink-0 flex-col gap-4 border-b border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                    <h2 className="font-semibold text-zinc-900">
                        Sites information
                    </h2>
                    <p className="text-sm text-zinc-500">
                        Set the campaign period and pricing for each placement.
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <SitesPicker
                        cartSites={values.sites}
                        onChange={(sites) => onChange({ sites })}
                    />
                    <LedPicker
                        cartLEDs={values.leds}
                        onChange={(leds) => onChange({ leds })}
                    />
                </div>
            </header>

            {!hasPlacements ? (
                <EmptyPlacements />
            ) : (
                <div className="grid min-w-0 grid-cols-1 lg:h-[700px] lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">

                    {/* Sidebar */}
                    <aside className="flex min-h-0 min-w-0 flex-col overflow-hidden border-b border-slate-200 bg-slate-50 lg:border-b-0 lg:border-r">
                        <ScrollArea className="min-h-0 flex-1">
                            <div className="flex flex-col gap-3 p-3">
                                {placements.map(({ site, ...item }) => {
                                    const packageRate = Number(item.package_rate);
                                    const srp = Number(item.srp);

                                    const cycle = getBillingCycle(item.date.from, item.date.to)
                                    const difference = item.type === "led"
                                        ? getDurationInDays(item.date.from, item.date.to)
                                        : getMonthlyDuration(item.date.from, item.date.to);

                                    let contractAmount = 0;
                                    let srpTotal = 0;

                                    if (item.type === "led") {
                                        const spotsRate = Number(item.spots_rate);
                                        const spotsCount = item.spots_count;

                                        const hasPackageRate = packageRate > 0 && spotsCount === 0;

                                        const spots = hasPackageRate
                                            ? Math.floor(packageRate / spotsRate / difference)
                                            : spotsCount;

                                        contractAmount = hasPackageRate
                                            ? packageRate
                                            : spotsRate * spots * difference;

                                        srpTotal = item.is_free
                                            ? contractAmount
                                            : srp * spots * difference;

                                        if (item.is_free) {
                                            contractAmount = 0;
                                        }
                                    } else {
                                        contractAmount = getTotalGivenRate(packageRate * difference, { site, ...item });
                                        srpTotal = getTotalSiteSRP({ site, ...item }, difference) + getAddOnTotal({ site, ...item });
                                    }

                                    const margin = contractAmount - srpTotal;
                                    const isActive = activeItem === site.site_code;

                                    return <div role="button" onClick={() => setActiveItem(site.site_code)} key={site.ID} data-active={isActive} className="group bg-white rounded-lg data-[active=true]:bg-main-400 transition-all ease-out">
                                        <header className="p-4 pb-1 flex items-center gap-2">
                                            <h1 className="font-semibold text-main-400 group-data-[active=true]:text-white text-xs">{site.site_code}</h1>
                                            <Badge className="text-[0.65rem] rounded-full bg-main-100/60 hover:bg-main-100/60 group-data-[active=true]:bg-white/20">{site.size}</Badge>
                                        </header>
                                        <main className="p-4 pt-0 flex flex-col gap-2">
                                            <p title={site.address} className="uppercase text-xs text-zinc-500 group-data-[active=true]:text-white/70 line-clamp-1">{site.address}</p>
                                            <div className="flex gap-2 items-center group-data-[active=true]:text-white">
                                                <CalendarIcon className="shrink-0" size={16} />
                                                <span className="font-medium text-xs leading-none">{cycle.label}</span>
                                            </div>
                                            <div className="flex gap-2 items-center group-data-[active=true]:text-white">
                                                <TagIcon className="shrink-0" size={16} />
                                                <p className="uppercase text-sm leading-none">{formatAmount(contractAmount)}</p>
                                                <Badge
                                                    className={cn(
                                                        "gap-1 h-5 px-2 text-[0.6rem] shadow-none rounded-full",
                                                        margin >= 0
                                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                                            : "bg-red-200 text-red-600 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-200"
                                                    )}
                                                >
                                                    {margin >= 0 ? (
                                                        <TrendingUp size={12} />
                                                    ) : (
                                                        <TrendingDown size={12} />
                                                    )}

                                                    {formatAmount(Math.abs(margin))}
                                                </Badge>
                                            </div>
                                        </main>
                                    </div>
                                })}
                            </div>
                        </ScrollArea>
                    </aside>

                    {/* Main editor */}
                    <main className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-white">
                        <ScrollArea className="min-h-0 flex-1">
                            <div className="flex min-w-0 flex-col gap-4 p-3">
                                {activePlacement &&
                                    <>
                                        {activePlacement.type === "static" ?
                                            <SiteForm placement={activePlacement} values={values} onChange={onChange} /> :
                                            activePlacement.type === "led" ?
                                                <LEDForm placement={activePlacement} values={values} onChange={onChange} /> :
                                                <>Sorry the form cannot be loaded.</>}
                                    </>
                                }
                            </div>
                        </ScrollArea>
                    </main>
                </div>
            )}
        </section>
    );
}

function EmptyPlacements() {
    return (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 bg-zinc-50/50 p-8 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100">
                <MapPin className="size-7 text-zinc-500" />
            </div>

            <div className="grid gap-1">
                <h3 className="font-semibold text-zinc-900">
                    No placements added yet
                </h3>
                <p className="max-w-sm text-sm text-zinc-500">
                    Add a billboard site or LED placement to start
                    configuring your campaign.
                </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <ArrowUp className="size-3.5" />
                Use the buttons above to get started
            </div>
        </div>
    );
}

export default SiteStep;