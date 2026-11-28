export function toIsoDateInUtc(date: Date) {
  return date.toISOString().slice(0, 10)
}
