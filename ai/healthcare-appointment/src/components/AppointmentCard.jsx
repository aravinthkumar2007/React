import Icon from './Icon'
import { getDateParts, isPastAppointment } from '../utils/date'

const statusLabels = {
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export default function AppointmentCard({ appointment, doctor, onCancel, onReschedule }) {
  const { day, month, weekday } = getDateParts(appointment.dateIso)
  const isPast = appointment.status === 'completed' || isPastAppointment(appointment.dateIso, appointment.time)
  const isActive = appointment.status === 'confirmed' && !isPast

  return (
    <article className={`appointment-card ${appointment.status}`}>
      <div className="appointment-date">
        <span>{month}</span>
        <strong>{day}</strong>
        <small>{weekday}</small>
      </div>

      <div className="appointment-body">
        <div className="appointment-title-row">
          <h3>{doctor.name}</h3>
          <span className={`status-pill ${appointment.status}`}>
            <Icon name={appointment.status === 'cancelled' ? 'close' : 'check-circle'} size={13} />
            {statusLabels[appointment.status]}
          </span>
        </div>
        <p className="appointment-specialty">{doctor.specialty} · {doctor.credentials}</p>

        <div className="appointment-meta">
          <span><Icon name="clock" size={15} /> {appointment.time}</span>
          <span>
            <Icon name={appointment.visitType === 'video' ? 'video' : 'map-pin'} size={15} />
            {appointment.visitType === 'video' ? 'Video consultation' : doctor.location}
          </span>
        </div>

        <p className="appointment-reason">
          <span>Reason</span> {appointment.reason}
        </p>
      </div>

      <div className="appointment-actions">
        {isActive ? (
          <>
            <button className="button ghost small" type="button" onClick={() => onReschedule(appointment)}>
              <Icon name="refresh" size={15} /> Reschedule
            </button>
            <button className="button danger-text small" type="button" onClick={() => onCancel(appointment)}>
              <Icon name="trash" size={15} /> Cancel
            </button>
          </>
        ) : (
          <span className="appointment-note">
            {appointment.status === 'cancelled'
              ? 'This visit was cancelled'
              : appointment.status === 'completed'
                ? 'Visit completed'
                : 'Visit has passed'}
          </span>
        )}
      </div>
    </article>
  )
}
