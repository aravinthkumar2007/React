export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const TODAY_ISO = toISODate(new Date())

export function addDays(date, amount) {
  const next = new Date(date)
  next.setHours(12, 0, 0, 0)
  next.setDate(next.getDate() + amount)
  return next
}

export function dateFromISO(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day, 12, 0, 0, 0)
}

export function getUpcomingDays(count = 7) {
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  return Array.from({ length: count }, (_, index) => {
    const date = addDays(today, index)
    return {
      iso: toISODate(date),
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      dayLong: date.toLocaleDateString('en-US', { weekday: 'long' }),
      date: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      label:
        index === 0
          ? 'Today'
          : index === 1
            ? 'Tomorrow'
            : date.toLocaleDateString('en-US', { weekday: 'long' }),
      isToday: index === 0,
    }
  })
}

export function parseTime(time = '') {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return { hours: 0, minutes: 0 }

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const modifier = match[3].toUpperCase()

  if (modifier === 'PM' && hours !== 12) hours += 12
  if (modifier === 'AM' && hours === 12) hours = 0

  return { hours, minutes }
}

export function getAppointmentDate(iso, time = '12:00 AM') {
  const date = dateFromISO(iso)
  const { hours, minutes } = parseTime(time)
  date.setHours(hours, minutes, 0, 0)
  return date
}

export function isPastAppointment(iso, time) {
  return getAppointmentDate(iso, time).getTime() < Date.now()
}

export function formatFullDate(iso) {
  return dateFromISO(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getDateParts(iso) {
  const date = dateFromISO(iso)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  }
}
