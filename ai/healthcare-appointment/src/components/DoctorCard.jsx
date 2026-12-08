import Icon from './Icon'

export default function DoctorCard({ doctor, nextAvailable, onBook }) {
  return (
    <article className="doctor-card">
      <div className="doctor-card-top">
        <div
          className="doctor-avatar"
          style={{ '--avatar-bg': doctor.avatar.bg, '--avatar-fg': doctor.avatar.fg }}
          aria-hidden="true"
        >
          {doctor.avatar.initials}
        </div>

        <div className="doctor-identity">
          <div className="doctor-name-line">
            <h3>{doctor.name}</h3>
            {doctor.featured && (
              <span className="featured-badge">
                <Icon name="sparkles" size={12} /> Top rated
              </span>
            )}
          </div>
          <p className="doctor-specialty">
            {doctor.specialty} <span>·</span> {doctor.credentials}
          </p>
          <div className="doctor-stats">
            <span className="rating">
              <Icon name="star" size={14} /> {doctor.rating}
              <span className="muted">({doctor.reviews})</span>
            </span>
            <span className="stat-divider" />
            <span>
              <Icon name="award" size={14} /> {doctor.experience} yrs experience
            </span>
          </div>
        </div>
      </div>

      <p className="doctor-bio">{doctor.about}</p>

      <div className="tag-list">
        {doctor.tags.map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>

      <div className="doctor-details">
        <span>
          <Icon name="map-pin" size={15} /> {doctor.location}
        </span>
        <span>
          <Icon name="message" size={15} /> {doctor.languages.join(', ')}
        </span>
        {doctor.visitTypes.includes('video') && (
          <span className="video-available">
            <Icon name="video" size={15} /> Video visit
          </span>
        )}
      </div>

      <div className="doctor-card-footer">
        <div className="consult-fee">
          <span>Consultation fee</span>
          <strong>${doctor.fee}</strong>
        </div>

        <div className="next-available">
          <span className="next-label">Next available</span>
          <span className={nextAvailable ? 'next-value' : 'next-value muted'}>
            <Icon name="clock" size={14} />
            {nextAvailable
              ? `${nextAvailable.label}, ${nextAvailable.time}`
              : 'No slots this week'}
          </span>
        </div>

        <button className="button primary small" type="button" onClick={() => onBook(doctor)}>
          Book now <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </article>
  )
}
