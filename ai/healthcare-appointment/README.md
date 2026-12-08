# Carely — Healthcare Appointment Booking

A responsive React demo app for finding doctors and booking healthcare appointments. It uses mock data only — no backend, no payments, and no real appointments are created.

## Features

- Search and filter doctors by specialty, location, visit type, rating, fee, and same-day availability
- Sort doctors by recommended, earliest slot, rating, fee, or experience
- View doctor profiles with ratings, experience, tags, languages, and consultation fees
- Book a visit by choosing a date, time slot, and visit type
- Review booking details before confirming
- Manage appointments with reschedule and cancel actions
- Upcoming, past, and cancelled appointment tabs
- Responsive layout with a mobile filter drawer and booking sheet
- Accessibility basics: labelled controls, keyboard-friendly dialog, focus styles, and skip link

## Tech stack

- Vite
- React (JavaScript)
- Plain CSS

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Other scripts

```bash
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # lint source files
```

## Project structure

```text
src/
  components/
    AppointmentCard.jsx
    BookingModal.jsx
    DoctorCard.jsx
    Icon.jsx
  data/
    appointments.js
    doctors.js
  utils/
    date.js
    slots.js
  App.jsx
  App.css
  index.css
  main.jsx
```

## Disclaimer

This project is for demonstration purposes only and is not intended for medical emergencies or real patient data.
