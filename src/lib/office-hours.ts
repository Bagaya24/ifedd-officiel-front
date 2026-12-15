import { OFFICE_TIME_ZONE, officeSchedule } from "@/config/site";
import { formatHour } from "./hours-format";

export interface OfficeStatus {
    isOpen: boolean;
    label: string;
    detail: string;
}

const WEEKDAY_INDEX: Readonly<Record<string, number>> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};
const WEEKDAY_NAMES = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"] as const;

const toMinutes = (time: string): number => {
    const [h = "0", m = "0"] = time.split(":");
    return Number.parseInt(h, 10) * 60 + Number.parseInt(m, 10);
};

/** Jour et heure (en minutes) dans le fuseau du bureau, quel que soit le fuseau de l'appareil. */
function zonedNow(now: Date): { day: number; minutes: number } {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: OFFICE_TIME_ZONE,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(now);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    return {
        day: WEEKDAY_INDEX[get("weekday")] ?? 0,
        minutes: Number.parseInt(get("hour"), 10) * 60 + Number.parseInt(get("minute"), 10),
    };
}

function hoursFor(day: number) {
    const shift = officeSchedule.find((item) => item.days.includes(day));
    if (!shift?.open || !shift.close) return null;
    return { open: toMinutes(shift.open), close: toMinutes(shift.close), openText: shift.open, closeText: shift.close };
}

/** Le bureau est-il ouvert maintenant ? Sinon, quand rouvre-t-il ? */
export function getOfficeStatus(now: Date = new Date()): OfficeStatus {
    const { day, minutes } = zonedNow(now);
    const today = hoursFor(day);

    if (today && minutes >= today.open && minutes < today.close) {
        return { isOpen: true, label: "Bureau ouvert", detail: `Jusqu’à ${formatHour(today.closeText)}` };
    }
    if (today && minutes < today.open) {
        return { isOpen: false, label: "Bureau fermé", detail: `Ouvre aujourd’hui à ${formatHour(today.openText)}` };
    }
    for (let offset = 1; offset <= 7; offset += 1) {
        const nextDay = (day + offset) % 7;
        const next = hoursFor(nextDay);
        if (next) {
            const when = offset === 1 ? "demain" : (WEEKDAY_NAMES[nextDay] ?? "");
            return { isOpen: false, label: "Bureau fermé", detail: `Ouvre ${when} à ${formatHour(next.openText)}` };
        }
    }
    return { isOpen: false, label: "Bureau fermé", detail: "" };
}