import { useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { useMediaQuery } from "react-responsive";
import { CalendarIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import {
    addDays, addMonths, differenceInCalendarDays, differenceInCalendarMonths,
    format, isSameDay, startOfDay, startOfMonth,
} from "date-fns";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const presets = [1, 2, 3, 6, 12];
const count = (n: number, unit: string) => n + " " + unit + (n === 1 ? "" : "s");
const display = (date: Date) => format(date, "MMM d, yyyy");

// Anchor each anniversary to the original day. Short months clamp to month-end.
export function getBillingCycle(from: Date, to?: Date) {
    const start = startOfDay(from);
    const exclusive = addDays(startOfDay(to ?? addDays(from, 1)), 1);
    if (!(exclusive > start)) throw new RangeError("Invalid campaign period");
    let months = differenceInCalendarMonths(exclusive, start);
    if (addMonths(start, months) > exclusive) months--;
    const boundary = addMonths(start, months);
    const days = differenceInCalendarDays(exclusive, boundary);
    return {
        months, days, boundary,
        totalDays: differenceInCalendarDays(exclusive, start),
        label: [months && count(months, "month"), days && count(days, "day")]
            .filter(Boolean).join(" "),
    };
}

type Period = { from: Date; to: Date };
type Props = {
    value?: DateRange;
    onChange: (range: DateRange | undefined) => void;
    onApply?: (period: Period, cycle: ReturnType<typeof getBillingCycle>) => void;
    min?: Date;
    className?: string;
};

export default function CampaignDatePicker({ value, onChange, onApply, className, min }: Props) {
    const from = value?.from;
    const to = value?.to;
    const [month, setMonth] = useState(() => startOfMonth(from ?? new Date()));
    const [editing, setEditing] = useState<"from" | "to" | null>(null);
    const [pending, setPending] = useState<number | null>(null);
    const wide = useMediaQuery({ minWidth: 768 });
    const cycle = from && to ? getBillingCycle(from, to) : null;
    const active = cycle && !cycle.days && presets.includes(cycle.months)
        ? cycle.months : null;
    const field = editing ?? (!from ? "from" : !to ? "to" : null);

    function setDuration(start: Date, months: number) {
        onChange({ from: start, to: addDays(addMonths(start, months), -1) });
        setPending(null);
        setEditing(null);
        setMonth(startOfMonth(start));
    }

    function choose(day: Date) {
        if (pending) return setDuration(day, pending);
        if (from && field === "to") {
            onChange(day < from ? { from: day, to: from } : { from, to: day });
            setEditing(null);
        } else {
            onChange({ from: day });
            setEditing("to");
        }
    }

    function edit(key: "from" | "to") {
        setPending(null);
        setEditing(from ? key : "from");
        setMonth(startOfMonth(value?.[key] ?? from ?? month));
    }

    const selected = pending ?? (editing ? null : active);
    const chip = (on: boolean) => cn(
        "flex-1 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium",
        on ? "border-blue-300 bg-blue-50 text-blue-700" : "border-zinc-200 hover:bg-zinc-50"
    );

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" className="bg-main-100 text-white hover:bg-main-400 hover:text-white rounded-lg" variant="outline">More Options</Button>
            </DialogTrigger>
            <DialogContent className={cn("w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm gap-0", className)}>
                <DialogHeader>
                    <DialogTitle>Campaign period</DialogTitle>
                    <DialogDescription>Select a date range or choose a preset duration.</DialogDescription>
                </DialogHeader>
                <div className="py-4 pt-0">
                    <div className="my-5 flex items-end gap-2">
                        {(["from", "to"] as const).map(key => (
                            <div key={key} className="flex min-w-0 flex-1 items-end gap-2">
                                {key === "to" && <ArrowRightIcon className="mb-3 hidden shrink-0 text-zinc-400 sm:block" />}
                                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => edit(key)}>
                                    <span className="text-xs font-medium text-zinc-600">{key === "from" ? "Start date" : "End date"}</span>
                                    <span className={cn("mt-2 flex items-center gap-2 rounded-lg border p-2.5 text-xs sm:text-sm",
                                        field === key ? "border-blue-500 ring-2 ring-blue-50" : "border-zinc-200")}>
                                        <CalendarIcon className="shrink-0 text-zinc-500" />
                                        {value?.[key] ? display(value[key]) : "Select date"}
                                    </span>
                                </button>
                            </div>
                        ))}
                    </div>
                    <p className="mb-2 text-xs font-medium text-zinc-600">Quick duration</p>
                    <div className="flex flex-wrap gap-2">
                        {presets.map(n => (
                            <button key={n} type="button" aria-pressed={selected === n} className={chip(selected === n)}
                                onClick={() => {
                                    if (from) setDuration(from, n);
                                    else { setPending(n); setEditing("from"); }
                                }}>{count(n, "month")}</button>
                        ))}
                        <button type="button" aria-pressed={!selected} className={chip(!selected)}
                            onClick={() => edit(from ? "to" : "from")}>Custom</button>
                    </div>
                </div>
                <div className="border-t border-zinc-200 px-3 py-5">
                    <DayPicker
                        month={month} onMonthChange={setMonth} numberOfMonths={wide ? 2 : 1}
                        onDayClick={choose}
                        disabled={min ? { before: startOfDay(min) } : undefined}
                        startMonth={min ? startOfMonth(min) : undefined}
                        modifiers={{
                            selected: d => !!from && (isSameDay(d, from) || (!!to && d >= from && d <= to)),
                            endpoint: d => !!from && (isSameDay(d, from) || (!!to && isSameDay(d, to))),
                            extra: d => !!cycle && !!to && d >= cycle.boundary && d <= to,
                        }}
                        modifiersClassNames={{
                            selected: "bg-blue-50 text-blue-800",
                            extra: "!bg-amber-50 !text-amber-800",
                            endpoint: "[&>button]:!bg-blue-600 [&>button]:!text-white [&>button]:font-semibold",
                        }}
                        classNames={{
                            months: "relative flex flex-wrap justify-center gap-6",
                            month: "w-full max-w-[21rem] min-w-0 flex-1 basis-[16rem]",
                            nav: "absolute inset-x-0 top-0 flex justify-between pointer-events-none",
                            button_previous: "pointer-events-auto rounded-lg border border-zinc-200 p-1 hover:bg-zinc-100",
                            button_next: "pointer-events-auto rounded-lg border border-zinc-200 p-1 hover:bg-zinc-100",
                            chevron: "size-5 fill-zinc-600",
                            month_caption: "mb-3 flex h-8 items-center justify-center font-semibold",
                            month_grid: "w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1",
                            weekday: "pb-2 text-xs font-medium text-zinc-400",
                            day: "p-0 text-center first:rounded-l-lg last:rounded-r-lg",
                            day_button: "mx-auto block h-9 w-full max-w-9 rounded-lg hover:ring-1 hover:ring-blue-400 focus-visible:ring-2 focus-visible:ring-blue-500",
                            today: "font-bold underline underline-offset-4",
                            disabled: "opacity-30 cursor-not-allowed [&>button]:cursor-not-allowed",
                        }}
                    />
                </div>
                {onApply &&
                    <div className="flex items-center justify-between p-4 sm:px-6">
                        <button type="button" disabled={!cycle}
                            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-40"
                            onClick={() => { if (from && to && cycle) onApply({ from, to }, cycle); }}>Apply dates</button>
                    </div>
                }
            </DialogContent>
        </Dialog>
    );
}
