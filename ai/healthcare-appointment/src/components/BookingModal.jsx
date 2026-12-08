import { useEffect, useState } from 'react'
import Icon from './Icon'
import { patient } from '../data/appointments'
import { formatFullDate, getUpcomingDays } from '../utils/date'
import { getAllSlots, getSlotGroups } from '../utils/slots'

export default function BookingModal({ doctor, appointment, appointments, onClose, onConfirm }) {
  const isReschedule = Boolean(appointment)

  const days = getUpcomingDays(7)
  const [step, setStep] = useState('select')
  const [dateIso, setDateIso] = useState(appointment?.dateIso || days[0].iso)
  const [time, setTime] = useState(appointment?.time || '')
  const [visitType, setVisitType] = useState(appointment?.visitType || 'video')
  const [reason, setReason] = useState(appointment?.reason || '')
  const [patientName, setPatientName] = useState(appointment?.patientName || patient.name)
  const [phone, setPhone] = useState(appointment?.phone || patient.phone)
  const [error, setError] = useState('')

  const isBookedForDate = (iso, slotTime) =>
    appointments.some(
      (item) =>
        item.id !== appointment?.id &&
        item.status !== 'cancelled' &&
        item.doctorId === doctor.id &&
        item.dateIso === iso &&
        item.time === slotTime,
    )

  const isBookedForSelectedDate = (slotTime) => isBookedForDate(dateIso, slotTime)
  const slotGroups = getSlotGroups(doctor, dateIso, isBookedForSelectedDate)
  const selectedDay = days.find((day) => day.iso === dateIso)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleContinue = () => {
    const availableTimes = getAllSlots(doctor, dateIso, isBookedForSelectedDate)
    if (!time || !availableTimes.includes(time)) {
      setTime('')
      setError('Please choose an available time slot to continue.')
      return
    }
    if (!patientName.trim() || !phone.trim()) {
      setError('Please enter your name and phone number.')
      return
    }
    setError('')
    setStep('review')
  }

  const handleConfirm = () => {
    onConfirm({
      doctorId: doctor.id,
      dateIso,
      time,
      visitType,
      reason: reason.trim() || 'General consultation',
      patientName: patientName.trim(),
      phone: phone.trim(),
    })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <header className="booking-modal-header">
          <div>
            <span className="section-kicker">
              {isReschedule ? 'Reschedule visit' : 'New appointment'}
            </span>
            <h2 id="booking-title">
              {isReschedule ? 'Choose a new time' : `Book with ${doctor.name}`}
            </h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close booking">
            <Icon name="close" size={20} />
          </button>
        </header>

        <div className="booking-progress" aria-label="Booking progress">
          <div className={step === 'select' ? 'progress-step active' : 'progress-step complete'}>
            <span>{step === 'review' ? <Icon name="check" size={14} /> : '1'}</span>
            Choose a slot
          </div>
          <div className="progress-line" />
          <div className={step === 'review' ? 'progress-step active' : 'progress-step'}>
            <span>2</span>
            Review & confirm
          </div>
        </div>

        <div className="booking-modal-body">
          <div className="booking-doctor-summary">
            <div
              className="doctor-avatar small"
              style={{ '--avatar-bg': doctor.avatar.bg, '--avatar-fg': doctor.avatar.fg }}
              aria-hidden="true"
            >
              {doctor.avatar.initials}
            </div>
            <div className="booking-doctor-info">
              <strong>{doctor.name}</strong>
              <span>{doctor.specialty} · {doctor.credentials}</span>
            </div>
            <div className="booking-doctor-meta">
              <span className="rating"><Icon name="star" size={13} /> {doctor.rating}</span>
              <strong>${doctor.fee}</strong>
            </div>
          </div>

          {step === 'select' ? (
            <div className="booking-form">
              <section className="booking-section">
                <div className="booking-section-heading">
                  <h3>Select a date</h3>
                  <span>Next 7 days</span>
                </div>
                <div className="date-picker" role="group" aria-label="Choose appointment date">
                  {days.map((day) => {
                    const count = getAllSlots(doctor, day.iso, (slot) =>
                      isBookedForDate(day.iso, slot),
                    ).length
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        className={`date-pill ${dateIso === day.iso ? 'selected' : ''}`}
                        disabled={count === 0}
                        onClick={() => {
                          setDateIso(day.iso)
                          setTime('')
                          setError('')
                        }}
                        aria-pressed={dateIso === day.iso}
                      >
                        <span>{day.day}</span>
                        <strong>{day.date}</strong>
                        <small>{day.month}</small>
                        <em>{count === 0 ? 'Full' : `${count} slots`}</em>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="booking-section">
                <div className="booking-section-heading">
                  <h3>Available times</h3>
                  <span>{selectedDay?.label}, {formatFullDate(dateIso)}</span>
                </div>

                {slotGroups.length > 0 ? (
                  <div className="slot-groups">
                    {slotGroups.map((group) => (
                      <div className="slot-group" key={group.id}>
                        <div className="slot-group-label">
                          <Icon name={group.icon} size={16} />
                          <div>
                            <strong>{group.label}</strong>
                            <span>{group.period}</span>
                          </div>
                        </div>
                        <div className="slot-buttons">
                          {group.times.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              className={`slot-button ${time === slot ? 'selected' : ''}`}
                              onClick={() => {
                                setTime(slot)
                                setError('')
                              }}
                              aria-pressed={time === slot}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-slots">
                    <Icon name="calendar" size={22} />
                    <p>No slots on this day. Try another date.</p>
                  </div>
                )}
              </section>

              <section className="booking-section">
                <div className="booking-section-heading">
                  <h3>Visit type</h3>
                </div>
                <div className="visit-type-grid">
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                    disabled={!doctor.visitTypes.includes('video')}
                    onClick={() => setVisitType('video')}
                  >
                    <Icon name="video" size={19} />
                    <span><strong>Video consult</strong><small>From anywhere</small></span>
                  </button>
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'clinic' ? 'selected' : ''}`}
                    disabled={!doctor.visitTypes.includes('clinic')}
                    onClick={() => setVisitType('clinic')}
                  >
                    <Icon name="building" size={19} />
                    <span><strong>In-clinic visit</strong><small>{doctor.location}</small></span>
                  </button>
                </div>
              </section>

              <section className="booking-section">
                <div className="booking-section-heading">
                  <h3>Your details</h3>
                  <span>We'll send confirmation here</span>
                </div>
                <div className="form-grid">
                  <label className="field">
                    <span>Full name</span>
                    <input
                      type="text"
                      value={patientName}
                      onChange={(event) => setPatientName(event.target.value)}
                      placeholder="Your name"
                    />
                  </label>
                  <label className="field">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="(555) 000-0000"
                    />
                  </label>
                  <label className="field full">
                    <span>Reason for visit <em>(optional)</em></span>
                    <textarea
                      rows="2"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Briefly describe what you'd like to discuss"
                    />
                  </label>
                </div>
              </section>

              {error && (
                <p className="form-error" role="alert">
                  <Icon name="info" size={16} /> {error}
                </p>
              )}
            </div>
          ) : (
            <div className="review-panel">
              <div className="review-card">
                <div className="review-row">
                  <span>Doctor</span>
                  <strong>{doctor.name}</strong>
                </div>
                <div className="review-row">
                  <span>Date & time</span>
                  <strong>{formatFullDate(dateIso)} · {time}</strong>
                </div>
                <div className="review-row">
                  <span>Visit type</span>
                  <strong>{visitType === 'video' ? 'Video consultation' : `In-clinic · ${doctor.location}`}</strong>
                </div>
                <div className="review-row">
                  <span>Patient</span>
                  <strong>{patientName}</strong>
                </div>
                <div className="review-row">
                  <span>Contact</span>
                  <strong>{phone}</strong>
                </div>
                <div className="review-row">
                  <span>Reason</span>
                  <strong>{reason.trim() || 'General consultation'}</strong>
                </div>
                <div className="review-row total">
                  <span>Estimated fee</span>
                  <strong>${doctor.fee}</strong>
                </div>
              </div>
              <div className="review-note">
                <Icon name="shield" size={20} />
                <p>
                  This is a demo booking. No payment is collected and no real appointment is created.
                </p>
              </div>
            </div>
          )}
        </div>

        <footer className="booking-modal-footer">
          {step === 'select' ? (
            <>
              <button className="button ghost" type="button" onClick={onClose}>
                Cancel
              </button>
              <button className="button primary" type="button" onClick={handleContinue}>
                Review booking <Icon name="arrow-right" size={16} />
              </button>
            </>
          ) : (
            <>
              <button className="button ghost" type="button" onClick={() => setStep('select')}>
                <Icon name="chevron-left" size={16} /> Back
              </button>
              <button className="button primary" type="button" onClick={handleConfirm}>
                <Icon name="check" size={16} /> {isReschedule ? 'Confirm new time' : 'Confirm appointment'}
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  )
}
