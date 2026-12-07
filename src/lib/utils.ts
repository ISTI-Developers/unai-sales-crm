import { ChartConfig } from "@/components/ui/chart";
import { Request, SiteRow, THRESHOLD } from "@/interfaces/requests.interface";
import { Site } from "@/interfaces/sites.interface";
import { clsx, type ClassValue } from "clsx";
import {
  addDays,
  differenceInCalendarMonths,
  differenceInHours,
  differenceInMinutes,
  format,
  isToday,
  getISOWeek,
  getISOWeekYear,
  startOfISOWeek,
  getISOWeeksInYear,
  addWeeks,
  differenceInCalendarWeeks,
  startOfMonth,
  differenceInCalendarDays,
} from "date-fns";
import { useMemo } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function capitalize(text: string, separator: string = " "): string {
  const textStrip = text.split(separator);
  const newTextStrip = [];
  for (const strip of textStrip) {
    newTextStrip.push(strip.substring(0, 1).toUpperCase() + strip.slice(1));
  }

  return newTextStrip.join(" ");
}

export function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

export function splitFullName(fullName: string) {
  // Trim any extra spaces
  fullName = fullName.trim();

  // Find the last space in the string
  const lastSpaceIndex = fullName.lastIndexOf(" ");

  // If no space is found, assume the full name is either just first or last name
  if (lastSpaceIndex === -1) {
    return {
      first_name: fullName,
      last_name: "",
    };
  }

  // Split the name into first and last names
  const firstName = fullName.slice(0, lastSpaceIndex).trim();
  const lastName = fullName.slice(lastSpaceIndex + 1).trim();

  return {
    first_name: firstName,
    last_name: lastName,
  };
}

export const today = (date: string) => {
  return isToday(new Date(date))
    ? "Today"
    : format(new Date(date), "MMMM dd, yyyy");
};

export const getLogTime = (date: string) => {
  const currentDate = new Date();
  const logDate = new Date(date);

  const minsPassed = differenceInMinutes(currentDate, logDate);

  if (minsPassed < 60) {
    return `${minsPassed} mins ago`;
  } else {
    const hoursPassed = differenceInHours(currentDate, logDate);
    if (hoursPassed < 12) {
      return `${hoursPassed} hours ago`;
    } else {
      return format(logDate, "hh:mm a");
    }
  }
};
export function generatePassword(): string {
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const allChars = uppercaseChars + lowercaseChars + numbers;

  let password = "";

  // Ensure at least one uppercase letter, one lowercase letter, and one number
  password += uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
  password += lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];

  // Fill the remaining characters with random choices from all available characters
  for (let i = 3; i < 8; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle the password to ensure randomness
  password = password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");

  return password;
}
export interface Coordinate {
  lat: number;
  lng: number;
}
export const haversineDistance = (coords1: Coordinate, coords2: Coordinate) => {
  const toRad = (x: number) => (x * Math.PI) / 180;

  const R = 6371e3; // Earth's radius in meters
  const dLat = toRad(coords2.lat - coords1.lat);
  const dLng = toRad(coords2.lng - coords1.lng);
  const lat1 = toRad(coords1.lat);
  const lat2 = toRad(coords2.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const getSiteInstallationCost = (size: string, region: string) => {
  if (!size) return 0;
  const matches = size.match(/\d+(?:\.\d+)?/g);
  let maxCost = 25000;

  if (matches) {
    const [height, width] = matches;
    const H = Number(height);
    const W = Number(width);
    let minH = 40;
    let minW = 60;
    switch (region) {
      case "NORTH LUZON":
        minH = 50;
        maxCost = 30000;
        break;
      case "NATIONAL CAPITAL REGION":
        minH = 95;
        minW = 70;
        maxCost = 50000;
        break;
      case "VISAYAS":
      case "MINDANAO":
        minH = 70;
        minW = 50;
        break;
      default:
      case "SOUTH LUZON":
        break;
    }

    if (H > minH || W > minW) {
      return maxCost;
    }
    return 20000;
  }

  return 0;
};
export const getCost = (site_code: string) => {
  const region = Number(site_code.charAt(0));

  if (site_code.match(/NLX|SLX/)) {
    return 25;
  }
  switch (region) {
    case 2:
    case 3:
    case 4:
    case 5:
      return 25;
    default:
      return 23;
  }
};
export const getSiteMaterial = (
  size: string,
  site_code: string,
  customRate?: number,
) => {
  if (!size) return 0;
  const matches = size.match(/\d+(?:\.\d+)?/g);

  if (matches) {
    const [height, width] = matches;
    const H = Number(height);
    const W = Number(width);

    let materialCost = getCost(site_code);
    if (customRate && customRate > 0) {
      materialCost = customRate;
    }
    return H * W * materialCost;
  }

  return 0;
};

export const getTotalMonthly = (
  amount: number,
  to: string | Date,
  from: string | Date,
) => {
  return amount * getMonthlyDuration(from, to);
};

export const areDurationsEqual = <T>(items: T[], getDuration: (item: T) => number) => {
  if (items.length <= 1) return true;

  const firstDuration = getDuration(items[0]);

  return items.every((item) => getDuration(item) === firstDuration);
};
export const getMonthlyDuration = (from: Date | string, to: Date | string) => {
  return differenceInCalendarMonths(addDays(new Date(to), 1), new Date(from));
};
export const getDurationInDays = (from: Date | string, to: Date | string) => {
  const duration = differenceInCalendarDays(
    addDays(new Date(to), 1),
    new Date(from),
  );
  const nearest30 = Math.round(duration / 30) * 30;
  const deviation = Math.abs(duration - nearest30);
  // console.log({
  //   nearest30,
  //   duration,
  //   deviation: duration - nearest30,
  //   absDev: deviation,
  //   THRESHOLD,
  // });
  if (deviation <= THRESHOLD) {
    return nearest30;
  }
  return duration;
};
export const getTotalDaily = (
  amount: number,
  to: string | Date,
  from: string | Date,
) => {
  return amount * getDurationInDays(from, to);
};
export const getAddOnTotal = (item: SiteRow) => {
  const { installation, material } = item;

  const installationAmt =
    getSiteInstallationCost(item.site.size, item.site.region) *
    installation.free;
  const materialAmt =
    getSiteMaterial(item.site.size, item.site.site_code) * material.free;
  return installationAmt + materialAmt;
};

export const getDefaultInstallations = (duration: number) => {
  if (duration <= 5) {
    return 1;
  } else if (duration > 5 && duration <= 8) {
    return 2;
  } else if (duration > 8 && duration <= 11) {
    return 3;
  } else {
    return 4;
  }
};
export type Inclusion = {
  free: number;
  paid: number;
  cost: number;
};
export const getTotalSiteSRPBySite = (
  site: Site,
  installation: Inclusion,
  material: Inclusion,
  duration: number,
) => {
  if (!site) return 0;
  const siteSRP = Number(site.price) * duration;
  const installationSRP = getSiteInstallationCost(site.size, site.region);
  const materialSRP = getSiteMaterial(site.size, site.site_code);
  let tempSRP = siteSRP;

  if (installation.paid > 0) {
    tempSRP += installationSRP * installation.paid;
  }
  if (material.paid) {
    tempSRP += materialSRP * material.paid;
  }
  return tempSRP;
};

export const getTotalSiteSRP = (item: SiteRow, duration: number) => {
  const siteSRP = Number(item.srp) * duration;
  const installationSRP = getSiteInstallationCost(
    item.site.size,
    item.site.region,
  );
  const materialSRP = getSiteMaterial(item.site.size, item.site.site_code);

  let tempSRP = siteSRP;
  if (item.installation.paid > 0) {
    tempSRP += installationSRP * item.installation.paid;
  }

  if (item.material.paid > 0) {
    tempSRP += materialSRP * item.material.paid;
  }

  return tempSRP;
};

export const getTotalGivenRateBySite = (
  contract_rate: number,
  item: Site,
  installation: Inclusion,
  material: Inclusion,
) => {
  if (!item) return 0;

  let tempRate = contract_rate;
  const materialSRP = getSiteMaterial(item.size, item.site_code, material.cost);

  if (installation.paid > 0) {
    tempRate += installation.cost * installation.paid;
  }

  if (material.paid > 0) {
    tempRate += materialSRP * material.paid;
  }

  return tempRate;
};

export const getTotalChargeables = (item: SiteRow) => {
  let tempRate = 0;
  const materialSRP = getSiteMaterial(
    item.site.size,
    item.site.site_code,
    item.material.cost,
  );
  if (item.installation.paid > 0) {
    tempRate += item.installation.cost * item.installation.paid;
  }

  if (item.material.paid > 0) {
    tempRate += materialSRP * item.material.paid;
  }

  return tempRate;
};
export const getTotalChargeablesBySite = (
  installation: Inclusion,
  material: Inclusion,
  item?: Site,
) => {
  let tempRate = 0;
  if (!item) return 0;
  const materialSRP = getSiteMaterial(item.size, item.site_code, material.cost);
  if (installation.paid > 0) {
    tempRate += installation.cost * installation.paid;
  }

  if (material.paid > 0) {
    tempRate += materialSRP * material.paid;
  }

  return tempRate;
};
export const getTotalGivenRate = (contract_rate: number, item: SiteRow) => {
  const chargeableCost = getTotalChargeables(item);
  return contract_rate + chargeableCost;
};
export function getCurrentApprovers(request: Request) {
  const sorted = [...request.approvers].sort((a, b) => a.level - b.level);

  const rejected = sorted.find((a) => a.status === 2);
  if (rejected) return [rejected];

  const currentLevel = sorted.find((a) => a.status === 3)?.level;

  if (currentLevel == null) return [];

  return sorted.filter((a) => a.level === currentLevel && a.status === 3);
}

export function darkenColor(hex: string, depth: number, factor = 0.15): string {
  hex = hex.replace(/^#/, "");

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const scale = Math.max(0, 1 - depth * factor);

  const r = Math.round(parseInt(hex.slice(0, 2), 16) * scale);
  const g = Math.round(parseInt(hex.slice(2, 4), 16) * scale);
  const b = Math.round(parseInt(hex.slice(4, 6), 16) * scale);

  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export const customOrder = ["HOT", "ACTIVE", "ON/OFF", "POOL"];

export const pastelColors = [
  "#fecaca",
  "#f87171",
  "#dc2626",
  "#991b1b",
  "#450a0a",
  "#fde68a",
  "#fbbf24",
  "#d97706",
  "#92400e",
  "#451a03",
  "#d9f99d",
  "#a3e635",
  "#65a30d",
  "#3f6212",
  "#1a2e05",
  "#a7f3d0",
  "#34d399",
  "#059669",
  "#065f46",
  "#022c22",
];
export const colors = [
  "#756f65",
  "#7cb613",
  "#413267",
  "#4d9366",
  "#9c019a",
  "#8e8b98",
  "#872b32",
  "#4eb16b",
  "#7f40fd",
  "#38710b",
  "#610050",
  "#898220",
  "#589b7e",
  "#9bf420",
  "#96360a",
  "#4eeab3",
  "#50c378",
  "#a20473",
  "#767bab",
  "#73af1e",
  "#3d2459",
  "#5364ac",
  "#30ced0",
  "#7b89be",
  "#335ca9",
  "#32eae7",
  "#762162",
  "#44abbf",
  "#73388f",
  "#48bb94",
  "#56c1b8",
  "#513a7b",
  "#8d8668",
  "#3fc780",
  "#8de66a",
  "#452c02",
  "#a258fc",
  "#75aabc",
  "#59fff4",
  "#81a3ab",
  "#5560b8",
  "#7b1722",
  "#607c30",
  "#74ea67",
  "#5ebe59",
  "#9a3f2e",
  "#4e2bb2",
  "#4d73d4",
  "#70fe84",
  "#37de6d",
  "#4e729a",
  "#971a23",
  "#3a3541",
  "#233345",
  "#34d399",
  "#71717a",
  "#2563eb",
  "#475569",
  "#3a3541",
  "#09090b",
  "#000000",
  "#015064",
];

export const vibrantColors = [
  // 🔴 Reds / Pinks
  "#ef4444", // vibrant red
  "#f43f5e", // rose
  "#ec4899", // pink

  // 🟠 Oranges
  "#f97316", // orange
  "#fb923c", // tangerine
  "#f59e0b", // amber

  // 🟡 Yellows
  "#eab308", // yellow
  "#fde047", // bright yellow

  // 🟢 Greens
  "#22c55e", // green
  "#16a34a", // emerald
  "#34d399", // vibrant teal-green

  // 💧 Teals / Aquas
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#0ea5e9", // sky blue

  // 🔵 Blues
  "#2563eb", // bright blue
  "#3b82f6", // vivid indigo-blue
  "#1d4ed8", // saturated blue

  // 🟣 Purples
  "#8b5cf6", // violet
  "#a855f7", // purple
  "#d946ef", // fuchsia

  // ⚫ Optional deep contrast (keep minimal)
  "#09090b", // black
  "#233345", // black
];

export const chartColors = [
  "#ef4444", // red-500
  "#f97316", // orange-500
  "#f59e0b", // amber-500
  "#eab308", // yellow-500
  "#84cc16", // lime-500
  "#22c55e", // green-500
  "#10b981", // emerald-500
  "#14b8a6", // teal-500
  "#06b6d4", // cyan-500
  "#0ea5e9", // sky-500
  "#3b82f6", // blue-500
  "#6366f1", // indigo-500
  "#8b5cf6", // violet-500
  "#a855f7", // purple-500
  "#d946ef", // fuchsia-500
  "#ec4899", // pink-500
  "#f43f5e", // rose-500
  "#78716c", // stone-500
  "#6b7280", // gray-500
  "#64748b", // slate-500
  "#7f1d1d", // red-900
  "#7c2d12", // orange-900
  "#78350f", // amber-900
  "#713f12", // yellow-900
  "#365314", // lime-900
  "#14532d", // green-900
  "#064e3b", // emerald-900
  "#134e4a", // teal-900
  "#164e63", // cyan-900
  "#0c4a6e", // sky-900
  "#1e3a8a", // blue-900
  "#312e81", // indigo-900
  "#4c1d95", // violet-900
  "#581c87", // purple-900
  "#701a75", // fuchsia-900
  "#831843", // pink-900
  "#881337", // rose-900
  "#1c1917", // stone-900
  "#111827", // gray-900
  "#0f172a", // slate-900
].reverse();

export function getCurrentYearWeek() {
  const date = new Date();

  const year = getISOWeekYear(date);
  const week = getISOWeek(date);

  return {
    year,
    week,
    yearweek: Number(`${year}${String(week).padStart(2, "0")}`),
  };
}

export type WeekInfo = {
  label: string;
  month: string;
  weekOfMonth: number;
  isoWeek: number;
  yearweek: number;
  isCurrent: boolean;
  start: Date;
  end: Date;
};

export const generateWeeks = (
  year: number = new Date().getFullYear(),
): WeekInfo[] => {
  const startDate = startOfISOWeek(new Date(year, 0, 4));
  const totalWeeks = getISOWeeksInYear(new Date(year, 0, 1));

  const currentYearWeek = Number(
    `${getISOWeekYear(new Date())}${String(getISOWeek(new Date())).padStart(
      2,
      "0",
    )}`,
  );

  const weeks: WeekInfo[] = [];

  for (let i = 0; i < totalWeeks; i++) {
    const weekStart = addWeeks(startDate, i);
    const weekEnd = addDays(weekStart, 6);

    // Label based on the calendar month of the Monday
    const month = format(weekStart, "MMM");

    const weekOfMonth =
      differenceInCalendarWeeks(weekStart, startOfMonth(weekStart), {
        weekStartsOn: 1,
      }) + 1;

    const isoWeek = getISOWeek(weekStart);
    const isoYear = getISOWeekYear(weekStart);
    const yearweek = Number(`${isoYear}${String(isoWeek).padStart(2, "0")}`);

    weeks.push({
      label: `${month} Wk${weekOfMonth}`,
      month,
      weekOfMonth,
      isoWeek,
      yearweek,
      isCurrent: yearweek === currentYearWeek,
      start: weekStart,
      end: weekEnd,
    });
  }

  return weeks;
};

export const reportsSummaryConfig = {
  DRF: {
    label: "DRF",
    color: "#991b1b",
  },
  SU_1: {
    label: "SU 1",
    color: "#9a3412",
  },
  SU_2: {
    label: "SU 2",
    color: "#854d0e",
  },
  SU_3: {
    label: "SU 3",
    color: "#065f46",
  },
  SU_4: {
    label: "SU 4",
    color: "#1e40af",
  },
  SU_5: {
    label: "SU 5",
    color: "#1e1b4b",
  },
  "SU_6-V": {
    label: "SU 6",
    color: "#581c87",
  },
  "SU_6-M": {
    label: "SU 6",
    color: "#671fa7",
  },
  SU_7: {
    label: "SU 7",
    color: "#881337",
  },
  MGM: {
    label: "MGM",
    color: "#d1a093",
  },
  Sales: {
    label: "TAMC Sales",
    color: "#a112e3",
  },
  UTASI_Sales: {
    label: "UTASI Sales",
    color: "#f19283",
  },
} satisfies ChartConfig;

export const useWeeks = (year: number = new Date().getFullYear()) => {
  const weeks = useMemo(() => generateWeeks(year), [year]);

  const map = (key?: keyof WeekInfo) => {
    return new Map(
      weeks.map((week) => {
        return [[key ? key : week.yearweek], [week]];
      }),
    );
  };
  const getByISO = (iso: number) => {
    const week = weeks.find((week) => week.isoWeek === iso);
    if (!week) {
      throw new Error("No current week found");
    }
    return week;
  };

  const getByYearWeek = (yearweek: number) => {
    const week = weeks.find((week) => week.yearweek === yearweek);
    if (!week) {
      throw new Error("No current week found");
    }
    return week;
  };

  const current = () => {
    const currentWeek = weeks.find((week) => week.isCurrent);
    if (!currentWeek) {
      throw new Error("No current week found");
    }
    return currentWeek;
  };

  return { weeks, map, current, getByISO, getByYearWeek };
};

export const ordinal = (n: number) => {
  const mod100 = n % 100;

  if (mod100 >= 11 && mod100 <= 13) {
    return `${n}th`;
  }

  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
};
