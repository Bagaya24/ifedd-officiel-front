export function formatHour(time: string): string {
    const [hours = "", minutes = "00"] = time.split(":");
    const h = String(Number.parseInt(hours, 10));
    return minutes === "00" ? `${h}h` : `${h}h${minutes}`;
}