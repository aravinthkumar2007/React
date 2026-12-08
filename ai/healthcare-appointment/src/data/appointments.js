import { addDays, toISODate } from '../utils/date'
import { doctors } from './doctors'

export const patient = {
  name: 'Alex Morgan',
  phone: '+1 (555) 014-7823',
  email: 'alex.morgan@example.com',
}

export function createInitialAppointments() {
  const today = new Date()

  return [
    {
      id: 'apt-2048',
      doctorId: doctors[0].id,
      dateIso: toISODate(addDays(today, 3)),
      time: '11:00 AM',
      visitType: 'video',
      reason: 'Follow-up for blood pressure medication',
      patientName: patient.name,
      phone: patient.phone,
      status: 'confirmed',
    },
    {
      id: 'apt-2049',
      doctorId: doctors[4].id,
      dateIso: toISODate(addDays(today, 4)),
      time: '10:00 AM',
      visitType: 'clinic',
      reason: 'Annual wellness checkup',
      patientName: patient.name,
      phone: patient.phone,
      status: 'confirmed',
    },
    {
      id: 'apt-2050',
      doctorId: doctors[2].id,
      dateIso: toISODate(addDays(today, -12)),
      time: '03:00 PM',
      visitType: 'video',
      reason: 'Skin rash consultation',
      patientName: patient.name,
      phone: patient.phone,
      status: 'completed',
    },
  ]
}
