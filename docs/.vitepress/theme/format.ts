const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export const formatMonthYear = (iso: string) => (iso ? monthYear.format(new Date(iso)) : "");
export const formatDate = (iso: string) => (iso ? full.format(new Date(iso)) : "");
