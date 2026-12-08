import { dateFromISO, getUpcomingDays, toISODate } from './date'

const SLOT_GROUPS = [
  {
    id: 'morning',
    label: 'Morning',
    period: 'Before 12 PM',
    icon: 'sun',
    times: [
      '08:30 AM',
      '09:00 AM',
      '09:15 AM',
      '09:30 AM',
      '10:00 AM',
      '10:30 AM',
      '10:45 AM',
      '11:00 AM',
      '11:30 AM',
      '12:00 PM',
    ],
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    period: '12 PM – 5 PM',
    icon: 'cloud',
    times: [
      '01:00 PM',
      '01:30 PM',
      '02:00 PM',
      '02:30 PM',
      '03:00 PM',
      '03:30 PM',
      '04:00 PM',
      '04:30 PM',
    ],
  },
  {
    id: 'evening',
    label: 'Evening',
    period: 'After 5 PM',
    icon: 'moon',
    times: ['05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'],
  },
]

const SLOT_SETS = [
  [
    '09:00 AM',
    '09:30 AM',
    '10:30 AM',
    '11:00 AM',
    '01:30 PM',
    '02:00 PM',
    '04:30 PM',
    '05:30 PM',
  ],
  ['08:30 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '05:00 PM', '06:00 PM'],
  ['09:15 AM', '10:45 AM', '12:00 PM', '03:00 PM', '04:00 PM', '06:30 PM'],
  ['09:30 AM', '11:00 AM', '01:30 PM', '03:30 PM', '05:30 PM', '07:00 PM'],
]

function getDayOffset(iso) {
  const todayIso = toISODate(new Date())
  return Math.round((dateFromISO(iso) - dateFromISO(todayIso)) / 86400000)
}

export function getSlotGroups(doctor, iso, isBooked = () => false) {
  const dayOffset = getDayOffset(iso)
  if (dayOffset < 0) return []

  const availabilityLength = doctor.availability.length
  if (!doctor.availability[dayOffset % availabilityLength]) return []

  const slotSet = SLOT_SETS[(doctor.slotPattern + dayOffset) % SLOT_SETS.length]

  return SLOT_GROUPS.map((group) => ({
    ...group,
    times: group.times.filter((time) => slotSet.includes(time) && !isBooked(time)),
  })).filter((group) => group.times.length > 0)
}

export function getAllSlots(doctor, iso, isBooked = () => false) {
  return getSlotGroups(doctor, iso, isBooked).flatMap((group) => group.times)
}

export function getNextAvailable(doctor, isSlotBooked = () => false) {
  const days = getUpcomingDays(14)

  for (const day of days) {
    const bookedCheck = (time) => isSlotBooked(doctor.id, day.iso, time)
    const slots = getAllSlots(doctor, day.iso, bookedCheck)

    if (slots.length > 0) {
      return {
        dateIso: day.iso,
        time: slots[0],
        label: day.label,
      }
    }
  }

  return null
}
