/** 存进手机日历的一条提醒。不要账号，也不要通知权限：下载一个 .ics，点开就进日历。 */
export type When = "tomorrow" | "monday" | "month";
export const WHEN: { id: When; label: string }[] = [{ id: "tomorrow", label: "明天上午" }, { id: "monday", label: "下周一上午" }, { id: "month", label: "一个月后" }];
export function dayOf(when: When, now: Date): Date {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10);
  if (when === "month") { const target = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate(); return new Date(now.getFullYear(), now.getMonth() + 1, Math.min(now.getDate(), target), 10); }
  day.setDate(day.getDate() + (when === "tomorrow" ? 1 : (8 - day.getDay()) % 7 || 7)); return day;
}
const two = (value: number) => String(value).padStart(2, "0");
const local = (day: Date, hour = day.getHours(), minute = 0) => `${day.getFullYear()}${two(day.getMonth() + 1)}${two(day.getDate())}T${two(hour)}${two(minute)}00`;
const safe = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** 一行最多 75 个字节，长了要折。 */
function fold(line: string): string {
  const size = (char: string) => new TextEncoder().encode(char).length; let out = "", used = 0;
  for (const char of line) { if (used + size(char) > 73) { out += "\r\n "; used = 1; } out += char; used += size(char); }
  return out;
}
export function calendar({ title, note, url, when, now }: { title: string; note: string; url: string; when: When; now: Date }): string {
  const day = dayOf(when, now), stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI 树莓派//ZH", "BEGIN:VEVENT", `UID:${stamp}-${when}@raspberry`, `DTSTAMP:${stamp}`, `DTSTART:${local(day)}`, `DTEND:${local(day, day.getHours(), 30)}`, `SUMMARY:${safe(title)}`, `DESCRIPTION:${safe(`${note}\n${url}`)}`, `URL:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${safe(title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
