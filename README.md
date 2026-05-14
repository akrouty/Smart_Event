# Smart Event & Ticketing Platform

Modern MERN event discovery, ticket booking, QR ticketing, and role-based dashboards platform.

## Tech Stack

Frontend:
- React
- Vite
- Chakra UI
- Framer Motion
- React Router
- Zustand
- Axios
- Recharts
- qrcode.react

Backend:
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- multer

## Features

- Authentication with JWT
- Role based access for User, Organizer, and Admin
- Events CRUD
- Image upload
- Categories
- Booking system
- QR tickets
- User dashboard
- Organizer dashboard
- Admin dashboard
- Favorites
- Analytics

## Installation

Backend:
```bash
cd server
npm install
npm run dev
```

Seed demo data:
```bash
cd server
npm run seed
```

Frontend:
```bash
cd client
npm install
npm run dev
```

## Environment Variables

`server/.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/smart_event
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-secure-secret
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM="SmartEvent <no-reply@smartevent.tn>"
```

`client/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

## Testing Guide

1. Add `client/src/assets/logo.png`.
2. Run `npm run seed` inside `server` to create demo users, categories, and Tunisia events.
3. Login with `user@smartevent.tn`, `organizer@smartevent.tn`, or `admin@smartevent.tn`. The demo password is `123456`.
4. Browse published events in `/events`.
5. Favorite an event and view `/user/favorites`.
6. Book a ticket as user.
7. View QR ticket in `/user/tickets`.
8. Check in ticket as organizer from event bookings.
9. Manage bookings and events as admin.
10. View user, organizer, and admin dashboards.

## Google OAuth

Create OAuth credentials in Google Cloud Console and add this redirect URL:

```txt
http://localhost:5000/api/auth/google/callback
```

Then fill `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `server/.env`.

## Email Verification

Local signups receive an email verification link. If SMTP variables are empty in development, the backend logs the verification link to the console instead of sending an email.

## Roles

- User: browse events, favorite events, book tickets, view QR tickets.
- Organizer: create events, manage events, view bookings, check in attendees.
- Admin: manage events, manage bookings, view platform analytics.
