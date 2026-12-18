// Date helpers shared by the app pages (home-page countdown, week timeline).
// ISO strings in the schedule data are parsed as local dates: new Date("YYYY-
// MM-DD") would shift them for evening-timezone readers.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDay(iso) {
  const d = parseISO(iso);
  return `${WEEKDAYS[d.getDay()]} ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// "now" | "past" | "upcoming" for a schedule week ({start, end} ISO) relative
// to `today` (a local-midnight Date).
export function statusOf(week, today) {
  if (today >= parseISO(week.start) && today <= parseISO(week.end)) return "now";
  return today > parseISO(week.end) ? "past" : "upcoming";
}