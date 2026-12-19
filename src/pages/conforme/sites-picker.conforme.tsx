import Search from '@/components/search';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { columns, SiteAvailabilityWithStatus } from '@/data/sitePicker.columns';
import { useResponsiveTable } from '@/hooks/use-responsive-table';
import useAvailableSites from '@/hooks/useAvailableSites'
import { useImage, useThumbnail } from '@/hooks/useSites';
import { SiteRow } from '@/interfaces/requests.interface';
import { cn, getCost, getSiteInstallationCost } from '@/lib/utils';
import { addDays, differenceInCalendarDays, format, isBefore } from 'date-fns';
import { useInView } from 'framer-motion';
import { CircleCheck, ImageOff, Loader2, PlusIcon } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import { siteGlobalFilter } from './sites-picker.filter';
import { Badge } from '@/components/ui/badge';
import { getBookingContext, isQueueing } from '@/hooks/v2/useBookings';
import { TaggedBooking } from '@/interfaces/bookings.interface';

interface SitesPickerProps {
    cartSites: SiteRow[];
    onChange: (sites: SiteRow[]) => void;
}

const INITIAL_LIMIT = 30;

const getStartDate = (bookings: TaggedBooking[]) => {
    const { current, next } = getBookingContext(bookings);
    if (next) {
        if (next.booking_status === "RENEWAL") {
            console.log('next')
            return new Date(next.date_to);
        }

        if (isQueueing(next) || differenceInCalendarDays(new Date(next.date_from), new Date()) < 30) {
            console.log('current', current)
            return new Date(current?.date_from ?? new Date());
        }
    }
    if (current) {
        if (isBefore(new Date(current.date_to), new Date)) {
            return new Date();
        }
        console.log('current to')
        return new Date(current.date_to)
    }
    return new Date()
}
function SitesPicker({ cartSites, onChange }: SitesPickerProps) {
    const sites = useAvailableSites();
    const [open, setOpen] = useState(false);
    const [selectedSites, setSelectedSites] = useState<SiteAvailabilityWithStatus[]>([])

    const selectedCodes = useMemo(() => {
        return new Set(
            cartSites.map(item => item.site.site_code)
        );
    }, [cartSites]);

    const filteredSites = useMemo(() => {
        const availableSites: SiteAvailabilityWithStatus[] = sites.map(site => {
            const siteBookings = site.bookings;
            const { current, next } = getBookingContext(siteBookings);
            if (next) {
                if (next.booking_status === "RENEWAL") {
                    return {
                        ...site,
                        availability: `BOOKED UNTIL ${format(new Date(next.date_to), "yyyy-MM-dd")}`
                    };
                }

                if (isQueueing(next)) {
                    return {
                        ...site,
                        availability: `WITH QUEUEING ON ${format(new Date(next.date_from), "yyyy-MM-dd")}`
                    };
                }

                if (!current || differenceInCalendarDays(new Date(next.date_from), new Date()) < 30) {
                    return {
                        ...site,
                        availability: `BOOKED UNTIL ${format(new Date(next.date_to), "yyyy-MM-dd")}`
                    };
                }
            }



            if (current) {
                if (isQueueing(current)) {
                    return {
                        ...site,
                        availability: `WITH QUEUEING ON ${format(new Date(current.date_from), "yyyy-MM-dd")}`
                    };
                } else {
                    const difference = differenceInCalendarDays(new Date(current.date_to), new Date());
                    if (difference > 60) {
                        return {
                            ...site,
                            availability: `BOOKED UNTIL ${format(new Date(current.date_to), "yyyy-MM-dd")}`
                        };
                    }
                }

                return {
                    ...site,
                    availability: "AVAILABLE"
                };
            }


            return {
                ...site,
                availability: "AVAILABLE"
            };

        });

        const sortSelectedFirst = (sites: SiteAvailabilityWithStatus[]) => {
            return [...sites].sort((a, b) => {
                const aSelected = selectedCodes.has(a.site_code);
                const bSelected = selectedCodes.has(b.site_code);

                return Number(bSelected) - Number(aSelected);
            });
        };

        return sortSelectedFirst(availableSites)
    }, [sites, selectedCodes]);

    const { table, setGlobalFilter, globalFilter } = useResponsiveTable<SiteAvailabilityWithStatus, unknown>({ data: filteredSites, columns, size: INITIAL_LIMIT, globalFilterFn: siteGlobalFilter })

    const onSelectSites = () => {
        const sites = selectedSites.map(site => {
            const endDate = getStartDate(site.bookings);

            const existing = cartSites.find(
                item => item.site.site_code === site.site_code
            );

            if (existing) {
                return existing;
            }

            return {
                site: {
                    ID: site.ID,
                    site_code: site.site_code,
                    address: site.address,
                    size: site.size,
                    price: String(site.srp),
                    board_facing: site.board_facing,
                    region: site.region,
                    end_date: format(endDate, "yyyy-MM-dd"),
                },
                srp: String(site.srp),
                package_rate: "0",
                offered_rate: "",
                installation: {
                    free: 0,
                    paid: 0,
                    cost: getSiteInstallationCost(site.size, site.region)
                },
                material: {
                    free: 0,
                    paid: 0,
                    cost: getCost(site.site_code)
                },
                date: {
                    from: addDays(endDate, 1),
                    to: addDays(endDate, 31),
                },
            };
        });

        onChange(sites)

        setOpen(false);
    };

    useEffect(() => {
        setSelectedSites(
            filteredSites.filter(site => selectedCodes.has(site.site_code))
        );
    }, [selectedCodes, filteredSites]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className='w-fit h-7 pl-3'>
                    <PlusIcon />
                    <p>Add Site</p>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] lg:max-w-[80vw] flex flex-col gap-4">
                <DialogHeader>
                    <DialogTitle>Sites Selection</DialogTitle>
                    <DialogDescription>
                        Select the sites you wish to add to your conforme.
                    </DialogDescription>
                </DialogHeader>

                <header className='flex gap-4'>
                    <Search setValue={setGlobalFilter} />
                    {(table.getRowModel().rows.length > 0 && globalFilter.length > 2) && (
                        <Button
                            type="button"
                            className="h-7"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const filteredSites = table
                                    .getRowModel()
                                    .rows
                                    .map(row => row.original);

                                setSelectedSites(prev => {
                                    const allSelected = filteredSites.every(site =>
                                        prev.some(selected => selected.ID === site.ID)
                                    );

                                    if (allSelected) {
                                        // Deselect all filtered sites
                                        return prev.filter(
                                            selected =>
                                                !filteredSites.some(site => site.ID === selected.ID)
                                        );
                                    }

                                    // Select all filtered sites
                                    const newSites = filteredSites.filter(
                                        site => !prev.some(selected => selected.ID === site.ID)
                                    );

                                    return [...prev, ...newSites];
                                });
                            }}
                        >
                            {selectedSites.length > 0 &&
                                table.getRowModel().rows.every(row =>
                                    selectedSites.some(site => site.ID === row.original.ID)
                                )
                                ? "Deselect"
                                : "Select"}{" "}
                            {table.getRowModel().rows.length} sites
                        </Button>
                    )}
                </header>

                <ScrollArea className="h-[400px] min-h-0 w-full">
                    <main className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4 p-1">
                        {table.getRowModel().rows.map((row) => (
                            <SiteCard
                                key={row.id}
                                site={row.original}
                                selectedSites={selectedSites}
                                setSite={setSelectedSites}
                            />
                        ))}
                    </main>
                </ScrollArea>

                <footer className="ml-auto">
                    <Button
                        type="button"
                        disabled={selectedSites.length === 0}
                        onClick={onSelectSites}
                        variant="outline"
                        className="bg-main-100 text-white"
                    >
                        {cartSites.length > 0 ? "Update" : "Add"} ({selectedSites.length}) sites
                    </Button>
                </footer>
            </DialogContent>
        </Dialog>
    )
}

function SiteCard({
    site,
    selectedSites,
    setSite
}: {
    site: SiteAvailabilityWithStatus;
    selectedSites: SiteAvailabilityWithStatus[];
    setSite: Dispatch<SetStateAction<SiteAvailabilityWithStatus[]>>;
}) {
    const imageRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(imageRef, {
        once: true,
        margin: "200px",
    });
    const { data, isLoading } = useImage(site.site_code, undefined, isInView);
    const { data: thumbnail, isLoading: isThumbnailLoading } = useThumbnail(data?.selectedImage?.upload_id)
    const [imageLoaded, setImageLoaded] = useState(false);

    const imageUrl = data?.selectedImage?.url;

    // Reset when the image URL changes
    useEffect(() => {
        setImageLoaded(false);
    }, [imageUrl]);

    const isImageLoading = (isThumbnailLoading || isLoading) && !imageLoaded;

    return (
        <div
            ref={imageRef}
            role="button"
            onClick={() => {
                setSite(prev => {
                    if (prev.some(p => p.site_code === site.site_code)) {
                        return prev.filter(p => p.site_code !== site.site_code);
                    }

                    return [...prev, site];
                });
            }}
            className="relative rounded-lg border overflow-hidden w-full"
        >
            <div className="relative aspect-video bg-muted">
                {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="animate-spin text-muted-foreground" />
                    </div>
                )}
                {thumbnail ? (
                    <img
                        src={thumbnail}
                        alt={site.site_code}
                        loading="lazy"
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageLoaded(true)}
                        className={cn(
                            "w-full h-full object-cover transition-opacity duration-200",
                            !isImageLoading ? "opacity-100" : "opacity-0"
                        )}
                    />
                ) : !isImageLoading && <div className='flex items-center justify-center w-full h-full object-cover transition-opacity duration-200'>
                    <ImageOff size={40} />
                </div>}
            </div>
            {/* Selected overlay */}
            {selectedSites.some(
                item => item.site_code === site.site_code
            ) && (
                    <div className="absolute top-0 left-0 w-full h-full bg-emerald-900/20 flex items-center justify-center pointer-events-none z-[2]">
                        <CircleCheck
                            size={100}
                            className="text-emerald-400"
                        />
                    </div>
                )}
            <Badge className={cn('absolute top-2 right-2 text-[0.7rem] leading-tight',
                site.availability.includes("AVAILABLE") ? "bg-emerald-200 text-emerald-700 hover:bg-emerald-200" : "bg-red-200 text-red-700 hover:bg-red-200"
            )}>{site.availability}</Badge>

            <div className="absolute bottom-0 bg-gradient-to-t from-[#000000ee] from-25% to-transparent w-full text-white text-xs leading-tight p-3">
                <h3 className='text-sm font-semibold'>{site.site_code} <span>({site.size})</span></h3>
                <p className="text-[0.65rem] font-light">{site.address}</p>
                <p className="text-[0.55rem] italic font-light">{site.board_facing}</p>
            </div>
        </div>
    );
}

export default SitesPicker