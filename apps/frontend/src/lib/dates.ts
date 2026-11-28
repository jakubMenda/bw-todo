import { format, parse } from "date-fns"

const isoDateFormat = "yyyy-MM-dd"
const displayDateFormat = "d MMMM yyyy"

export function parseIsoDate(value: string) {
  return parse(value, isoDateFormat, new Date())
}

export function toIsoDate(date: Date) {
  return format(date, isoDateFormat)
}

export function formatDisplayDate(date: Date) {
  return format(date, displayDateFormat)
}
