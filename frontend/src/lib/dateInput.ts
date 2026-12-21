const pad = (value: number) => String(value).padStart(2, "0");

/** Local date as "YYYY-MM-DD" (what <input type="date"> and the API expect). */
export function toLocalIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
