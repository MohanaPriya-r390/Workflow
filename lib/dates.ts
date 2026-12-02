export function startOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function parseDateStart(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (y && m && d) {
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }
  return startOfDay(new Date(dateStr));
}

export function parseDateEnd(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (y && m && d) {
    return new Date(y, m - 1, d, 23, 59, 59, 999);
  }
  return endOfDay(new Date(dateStr));
}

export function toDateInputValue(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
