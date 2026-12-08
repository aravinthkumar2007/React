import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AppointmentCard from './components/AppointmentCard'
import BookingModal from './components/BookingModal'
import DoctorCard from './components/DoctorCard'
import Icon from './components/Icon'
import './App.css'
import { createInitialAppointments } from './data/appointments'
import { doctors, locations, specialties } from './data/doctors'
import { getUpcomingDays, isPastAppointment, parseTime, TODAY_ISO } from './utils/date'
import { getAllSlots, getNextAvailable } from './utils/slots'

const defaultFilters = {
  query: '',
  specialty: 'All specialties',
  location: 'All locations',
  sort: 'recommended',
  visitType: 'all',
  minRating: 0,
  maxFee: 200,
  availableToday: false,
}

const timeValue = (time = '11:59 PM') => {
  const { hours, minutes } = parseTime(time)
  return hours * 60 + minutes
}

function App() {
  const [filters, setFilters] = useState(defaultFilters)
  const [view, setView] = useState('find')
  const [appointments, setAppointments] = useState(createInitialAppointments)
  const [booking, setBooking] = useState(null)
  const [toast, setToast] = useState(null)
  const [appointmentTab, setAppointmentTab] = useState('upcoming')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const resultsRef = useRef(null)

  const doctorMap = useMemo(
    () => Object.fromEntries(doctors.map((doctor) => [doctor.id, doctor])),
    [],
  )

  const isSlotBooked = useCallback(
    (doctorId, dateIso, time) =>
      appointments.some(
        (appointment) =>
          appointment.status !== 'cancelled' &&
          appointment.doctorId === doctorId &&
          appointment.dateIso === dateIso &&
          appointment.time === time,
      ),
    [appointments],
  )

  const nextAvailability = useMemo(
    () =>
      Object.fromEntries(
        doctors.map((doctor) => [doctor.id, getNextAvailable(doctor, isSlotBooked)]),
      ),
    [isSlotBooked],
  )

  const filteredDoctors = useMemo(() => {
    const query = filters.query.trim().toLowerCase()

    const result = doctors.filter((doctor) => {
      const searchable = `${doctor.name} ${doctor.specialty} ${doctor.tags.join(' ')}`.toLowerCase()
      if (query && !searchable.includes(query)) return false
      if (filters.specialty !== 'All specialties' && doctor.specialty !== filters.specialty) return false
      if (
        filters.location !== 'All locations' &&
        doctor.location !== filters.location &&
        !(filters.location === 'Telehealth' && doctor.visitTypes.includes('video'))
      ) {
        return false
      }
      if (filters.visitType !== 'all' && !doctor.visitTypes.includes(filters.visitType)) return false
      if (doctor.rating < filters.minRating || doctor.fee > filters.maxFee) return false
      if (filters.availableToday) {
        const todaySlots = getAllSlots(doctor, TODAY_ISO, (time) =>
          isSlotBooked(doctor.id, TODAY_ISO, time),
        )
        if (todaySlots.length === 0) return false
      }
      return true
    })

    return result.sort((a, b) => {
      switch (filters.sort) {
        case 'rating':
          return b.rating - a.rating || b.reviews - a.reviews
        case 'fee-low':
          return a.fee - b.fee
        case 'fee-high':
          return b.fee - a.fee
        case 'experience':
          return b.experience - a.experience
        case 'earliest': {
          const first = nextAvailability[a.id]
          const second = nextAvailability[b.id]
          if (!first) return 1
          if (!second) return -1
          return (
            first.dateIso.localeCompare(second.dateIso) ||
            timeValue(first.time) - timeValue(second.time)
          )
        }
        default:
          return Number(b.featured) - Number(a.featured) || b.rating - a.rating
      }
    })
  }, [filters, isSlotBooked, nextAvailability])

  const heroDays = useMemo(() => {
    return getUpcomingDays(3).map((day) => ({
      ...day,
      slots: getAllSlots(doctors[0], day.iso, (time) =>
        isSlotBooked(doctors[0].id, day.iso, time),
      ).slice(0, 3),
    }))
  }, [isSlotBooked])

  const appointmentGroups = useMemo(() => {
    const groups = { upcoming: [], past: [], cancelled: [] }
    appointments.forEach((appointment) => {
      if (appointment.status === 'cancelled') {
        groups.cancelled.push(appointment)
      } else if (appointment.status === 'completed' || isPastAppointment(appointment.dateIso, appointment.time)) {
        groups.past.push(appointment)
      } else {
        groups.upcoming.push(appointment)
      }
    })
    return groups
  }, [appointments])

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.body.style.overflow = booking ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [booking])

  const scrollToResults = () => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

  const handleSearch = (event) => {
    event.preventDefault()
    setView('find')
    scrollToResults()
  }

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const resetFilters = () => setFilters(defaultFilters)

  const handleConfirmBooking = (details) => {
    if (!booking) return

    if (booking.appointment) {
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === booking.appointment.id
            ? { ...appointment, ...details, status: 'confirmed' }
            : appointment,
        ),
      )
      showToast('Your appointment has been rescheduled.')
    } else {
      setAppointments((current) => [
        ...current,
        { id: `apt-${Date.now()}`, ...details, status: 'confirmed' },
      ])
      showToast('Appointment confirmed! Your visit is now in My appointments.')
    }

    setBooking(null)
    setView('appointments')
    setAppointmentTab('upcoming')
  }

  const handleCancelAppointment = (appointment) => {
    setAppointments((current) =>
      current.map((item) =>
        item.id === appointment.id ? { ...item, status: 'cancelled' } : item,
      ),
    )
    showToast('Appointment cancelled.', 'info')
  }

  const openReschedule = (appointment) => {
    const doctor = doctorMap[appointment.doctorId]
    if (doctor) setBooking({ doctor, appointment })
  }

  const closeBooking = useCallback(() => setBooking(null), [])

  const visibleAppointments = appointmentGroups[appointmentTab]

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <div className="announcement">
        <div className="container announcement-inner">
          <Icon name="sparkles" size={14} />
          <span>Now offering same-day virtual consultations with verified doctors.</span>
          <button type="button" onClick={() => setView('find')}>Find care <Icon name="arrow-right" size={13} /></button>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <button
            className="brand"
            type="button"
            onClick={() => {
              setView('find')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <span className="brand-mark"><Icon name="plus" size={20} strokeWidth={2.6} /></span>
            <span className="brand-name">carely<span>.</span></span>
          </button>

          <nav className="main-nav" aria-label="Main navigation">
            <button
              type="button"
              className={view === 'find' ? 'active' : ''}
              onClick={() => {
                setView('find')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              Find doctors
            </button>
            <button
              type="button"
              className={view === 'appointments' ? 'active' : ''}
              onClick={() => {
                setView('appointments')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              My appointments
              <span className="nav-count">{appointmentGroups.upcoming.length}</span>
            </button>
          </nav>

          <div className="header-actions">
            <button className="header-link" type="button" onClick={() => showToast('Support is available 24/7 in the full product.', 'info')}>
              <Icon name="info" size={17} /> Help
            </button>
            <div className="patient-chip">
              <span className="patient-avatar">AM</span>
              <span className="patient-name">Alex Morgan</span>
              <Icon name="chevron-down" size={14} />
            </div>
          </div>
        </div>
      </header>

      {view === 'find' ? (
        <>
          <section className="hero">
            <div className="container hero-grid">
              <div className="hero-copy">
                <span className="eyebrow"><Icon name="heart" size={14} /> Healthcare, simplified</span>
                <h1>Find your doctor.<br /><span>Book in minutes.</span></h1>
                <p className="hero-subtitle">
                  Compare verified specialists, see real-time availability, and reserve a visit that fits your day — all in one place.
                </p>

                <form className="search-panel" onSubmit={handleSearch}>
                  <label className="search-field">
                    <Icon name="search" size={19} />
                    <input
                      type="search"
                      value={filters.query}
                      onChange={(event) => updateFilter('query', event.target.value)}
                      placeholder="Search doctors, specialties, concerns..."
                      aria-label="Search doctors"
                    />
                  </label>
                  <span className="search-divider" />
                  <label className="search-field select-field">
                    <Icon name="map-pin" size={19} />
                    <select
                      value={filters.location}
                      onChange={(event) => updateFilter('location', event.target.value)}
                      aria-label="Choose location"
                    >
                      <option>All locations</option>
                      {locations.map((location) => <option key={location}>{location}</option>)}
                    </select>
                    <Icon name="chevron-down" size={15} />
                  </label>
                  <button className="search-button" type="submit">
                    Search <Icon name="arrow-right" size={17} />
                  </button>
                </form>

                <div className="trust-row">
                  <div className="avatar-stack" aria-hidden="true">
                    <span>SM</span><span>JC</span><span>PS</span><span>+</span>
                  </div>
                  <div className="trust-copy">
                    <span className="stars"><Icon name="star" size={13} /> <Icon name="star" size={13} /> <Icon name="star" size={13} /> <Icon name="star" size={13} /> <Icon name="star" size={13} /></span>
                    <strong>4.9/5</strong> from 12,000+ patient reviews
                  </div>
                  <span className="trust-divider" />
                  <div className="trust-verified"><Icon name="shield" size={16} /> Verified doctors</div>
                </div>
              </div>

              <div className="hero-visual" aria-hidden="true">
                <div className="floating-card float-top">
                  <span className="float-icon mint"><Icon name="calendar" size={17} /></span>
                  <div><strong>Same-day slots</strong><span>142 doctors available today</span></div>
                </div>

                <div className="hero-preview-card">
                  <div className="preview-head">
                    <div><span className="preview-eyebrow">QUICK BOOK</span><h2>Your care, at a glance</h2></div>
                    <span className="live-badge"><i /> Live</span>
                  </div>

                  <div className="preview-doctor">
                    <div
                      className="doctor-avatar"
                      style={{ '--avatar-bg': doctors[0].avatar.bg, '--avatar-fg': doctors[0].avatar.fg }}
                    >
                      {doctors[0].avatar.initials}
                    </div>
                    <div>
                      <strong>{doctors[0].name}</strong>
                      <span>{doctors[0].specialty}</span>
                    </div>
                    <span className="preview-rating"><Icon name="star" size={13} /> {doctors[0].rating}</span>
                  </div>

                  <div className="preview-slots">
                    {heroDays.map((day) => (
                      <div className={`preview-day ${day.slots.length === 0 ? 'disabled' : ''}`} key={day.iso}>
                        <span>{day.day}</span>
                        <strong>{day.date}</strong>
                        <small>{day.slots.length > 0 ? day.slots[0] : 'Full'}</small>
                      </div>
                    ))}
                  </div>

                  <button
                    className="preview-book"
                    type="button"
                    tabIndex={-1}
                    onClick={() => setBooking({ doctor: doctors[0] })}
                  >
                    Book a quick consult <Icon name="arrow-right" size={16} />
                  </button>
                </div>

                <div className="floating-card float-bottom">
                  <span className="float-icon blue"><Icon name="shield" size={17} /></span>
                  <div><strong>Secure & private</strong><span>Your health data stays protected</span></div>
                </div>
              </div>
            </div>
          </section>

          <section className="stats-strip">
            <div className="container stats-grid">
              <div><strong>2,400+</strong><span>Verified doctors</span></div>
              <div><strong>15 min</strong><span>Average booking time</span></div>
              <div><strong>4.9/5</strong><span>Patient satisfaction</span></div>
              <div><strong>24/7</strong><span>Care access</span></div>
            </div>
          </section>

          <main className="container main-content" id="main-content" ref={resultsRef}>
            <div className="section-heading">
              <div>
                <span className="section-kicker">Find care</span>
                <h2>Find the right doctor for you</h2>
                <p>Browse trusted specialists and book a time that works for you.</p>
              </div>
              <button
                className="button outline filter-toggle"
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <Icon name="filter" size={17} /> Filters
              </button>
            </div>

            <div className="specialty-scroller" aria-label="Filter by specialty">
              <button
                type="button"
                className={`specialty-chip ${filters.specialty === 'All specialties' ? 'selected' : ''}`}
                onClick={() => updateFilter('specialty', 'All specialties')}
              >
                <Icon name="plus" size={14} /> All specialties
              </button>
              {specialties.map((specialty) => (
                <button
                  type="button"
                  key={specialty}
                  className={`specialty-chip ${filters.specialty === specialty ? 'selected' : ''}`}
                  onClick={() => updateFilter('specialty', specialty)}
                >
                  {specialty}
                </button>
              ))}
            </div>

            {mobileFiltersOpen && (
              <button
                className="filter-scrim"
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              />
            )}

            <div className="content-layout">
              <aside className={`filters-panel ${mobileFiltersOpen ? 'open' : ''}`}>
                <div className="filter-panel-head">
                  <div><Icon name="filter" size={17} /><strong>Filters</strong></div>
                  <div className="filter-head-actions">
                    <button type="button" className="text-button" onClick={resetFilters}>Reset</button>
                    <button
                      type="button"
                      className="close-filters"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Close filters"
                    >
                      <Icon name="close" size={18} />
                    </button>
                  </div>
                </div>

                <div className="filter-group">
                  <label className="filter-label" htmlFor="specialty-filter">Specialty</label>
                  <div className="select-wrap">
                    <select
                      id="specialty-filter"
                      value={filters.specialty}
                      onChange={(event) => updateFilter('specialty', event.target.value)}
                    >
                      <option>All specialties</option>
                      {specialties.map((specialty) => <option key={specialty}>{specialty}</option>)}
                    </select>
                    <Icon name="chevron-down" size={15} />
                  </div>
                </div>

                <div className="filter-group">
                  <label className="filter-label" htmlFor="location-filter">Location</label>
                  <div className="select-wrap">
                    <select
                      id="location-filter"
                      value={filters.location}
                      onChange={(event) => updateFilter('location', event.target.value)}
                    >
                      <option>All locations</option>
                      {locations.map((location) => <option key={location}>{location}</option>)}
                    </select>
                    <Icon name="chevron-down" size={15} />
                  </div>
                </div>

                <div className="filter-group">
                  <span className="filter-label">Visit type</span>
                  <div className="radio-list">
                    {[
                      { value: 'all', label: 'Any visit type' },
                      { value: 'video', label: 'Video consultation' },
                      { value: 'clinic', label: 'In-clinic visit' },
                    ].map((option) => (
                      <label className={`radio-row ${filters.visitType === option.value ? 'selected' : ''}`} key={option.value}>
                        <input
                          type="radio"
                          name="visitType"
                          value={option.value}
                          checked={filters.visitType === option.value}
                          onChange={() => updateFilter('visitType', option.value)}
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="filter-group">
                  <div className="filter-label-row">
                    <span className="filter-label">Minimum rating</span>
                    <strong>{filters.minRating === 0 ? 'Any' : `${filters.minRating}+`}</strong>
                  </div>
                  <input
                    className="range-input"
                    type="range"
                    min="0"
                    max="4.9"
                    step="0.1"
                    value={filters.minRating}
                    onChange={(event) => updateFilter('minRating', Number(event.target.value))}
                  />
                  <div className="range-labels"><span>Any</span><span>4.9</span></div>
                </div>

                <div className="filter-group">
                  <div className="filter-label-row">
                    <span className="filter-label">Max consultation fee</span>
                    <strong>${filters.maxFee}</strong>
                  </div>
                  <input
                    className="range-input"
                    type="range"
                    min="75"
                    max="150"
                    step="5"
                    value={filters.maxFee}
                    onChange={(event) => updateFilter('maxFee', Number(event.target.value))}
                  />
                  <div className="range-labels"><span>$75</span><span>$150</span></div>
                </div>

                <label className="toggle-row">
                  <span>
                    <strong>Available today</strong>
                    <small>Show doctors with open slots</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={filters.availableToday}
                    onChange={(event) => updateFilter('availableToday', event.target.checked)}
                  />
                  <i />
                </label>

                <div className="filter-help">
                  <Icon name="info" size={16} />
                  <span>All doctors are verified for this demo experience.</span>
                </div>

                <button className="button primary full-width mobile-apply" type="button" onClick={() => setMobileFiltersOpen(false)}>
                  Show {filteredDoctors.length} doctors
                </button>
              </aside>

              <section className="results-panel">
                <div className="results-toolbar">
                  <p><strong>{filteredDoctors.length}</strong> doctor{filteredDoctors.length === 1 ? '' : 's'} available</p>
                  <label className="sort-control">
                    <span>Sort:</span>
                    <select value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)}>
                      <option value="recommended">Recommended</option>
                      <option value="earliest">Earliest available</option>
                      <option value="rating">Highest rated</option>
                      <option value="fee-low">Lowest fee</option>
                      <option value="fee-high">Highest fee</option>
                      <option value="experience">Most experienced</option>
                    </select>
                    <Icon name="chevron-down" size={15} />
                  </label>
                </div>

                {filteredDoctors.length > 0 ? (
                  <div className="doctor-grid">
                    {filteredDoctors.map((doctor) => (
                      <DoctorCard
                        key={doctor.id}
                        doctor={doctor}
                        nextAvailable={nextAvailability[doctor.id]}
                        onBook={(selectedDoctor) => setBooking({ doctor: selectedDoctor })}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-icon"><Icon name="search" size={26} /></span>
                    <h3>No doctors match your filters</h3>
                    <p>Try a different specialty, location, or a wider fee range.</p>
                    <button className="button outline" type="button" onClick={resetFilters}>Reset filters</button>
                  </div>
                )}
              </section>
            </div>
          </main>
        </>
      ) : (
        <main className="container appointments-view" id="main-content">
          <div className="appointments-heading">
            <div>
              <span className="section-kicker">Your schedule</span>
              <h2>My appointments</h2>
              <p>Manage your upcoming visits and review your care history.</p>
            </div>
            <button className="button primary" type="button" onClick={() => setView('find')}>
              <Icon name="plus" size={17} /> Book new appointment
            </button>
          </div>

          <div className="appointment-tabs" role="tablist" aria-label="Appointment status">
            {[
              { id: 'upcoming', label: 'Upcoming', count: appointmentGroups.upcoming.length },
              { id: 'past', label: 'Past', count: appointmentGroups.past.length },
              { id: 'cancelled', label: 'Cancelled', count: appointmentGroups.cancelled.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={appointmentTab === tab.id}
                className={appointmentTab === tab.id ? 'active' : ''}
                onClick={() => setAppointmentTab(tab.id)}
              >
                {tab.label} <span>{tab.count}</span>
              </button>
            ))}
          </div>

          {visibleAppointments.length > 0 ? (
            <div className="appointments-list">
              {visibleAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  doctor={doctorMap[appointment.doctorId]}
                  onCancel={handleCancelAppointment}
                  onReschedule={openReschedule}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state appointment-empty">
              <span className="empty-icon"><Icon name="calendar" size={26} /></span>
              <h3>No {appointmentTab} appointments</h3>
              <p>When you book a visit, it will appear here so you can manage it easily.</p>
              <button className="button primary" type="button" onClick={() => setView('find')}>
                Find a doctor <Icon name="arrow-right" size={16} />
              </button>
            </div>
          )}

          <div className="care-reminder">
            <span className="reminder-icon"><Icon name="info" size={20} /></span>
            <div>
              <strong>Need to make a change?</strong>
              <p>You can reschedule or cancel a confirmed appointment up to 2 hours before the visit.</p>
            </div>
          </div>
        </main>
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-mark small"><Icon name="plus" size={16} strokeWidth={2.6} /></span>
            <strong>carely<span>.</span></strong>
            <span>Care that fits your life.</span>
          </div>
          <p className="disclaimer">
            Demo experience only. Not for medical emergencies — call your local emergency number for urgent care.
          </p>
          <div className="footer-links">
            <button type="button" onClick={() => showToast('Privacy page is not part of this demo.', 'info')}>Privacy</button>
            <button type="button" onClick={() => showToast('Terms page is not part of this demo.', 'info')}>Terms</button>
            <button type="button" onClick={() => showToast('Support is available 24/7 in the full product.', 'info')}>Contact</button>
          </div>
        </div>
      </footer>

      {booking && (
        <BookingModal
          doctor={booking.doctor}
          appointment={booking.appointment}
          appointments={appointments}
          onClose={closeBooking}
          onConfirm={handleConfirmBooking}
        />
      )}

      {toast && (
        <div className={`toast ${toast.tone}`} role="status" key={toast.id}>
          <Icon name={toast.tone === 'info' ? 'info' : 'check-circle'} size={18} />
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
