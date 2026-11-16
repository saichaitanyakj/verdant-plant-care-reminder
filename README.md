# Verdant | Plant Care Reminder

A full-stack plant care organizer with a React dashboard, an Express REST API, MongoDB persistence, JWT authentication, and server-side recurring reminder checks.

## Requirements

- Node.js 20 or newer and npm
- MongoDB locally, or a MongoDB Atlas connection string
- MongoDB locally (e.g. MongoDB Community Server) or a MongoDB Atlas connection string

## Setup
## Quick Start

1. Install the workspace dependencies from the project root:
1. Configure your database in `server/.env`:
   - A random `JWT_SECRET` has already been generated.
   - Set `MONGODB_URI` to your local MongoDB instance (`mongodb://127.0.0.1:27017/plant-care-reminder`) or your MongoDB Atlas connection string.

   ```powershell
   npm install
   ```
2. Start the project:
   - On Windows: double-click `start.bat` or run `.\start.ps1`
   - Or run standard npm:
     ```powershell
     npm run dev
     ```

2. Create `server/.env` from `server/.env.example`, then set `MONGODB_URI` and a long random `JWT_SECRET`.
3. Start both applications:
   - The React client runs at `http://localhost:5173`
   - The Express REST API runs at `http://localhost:5000`

3. Production build:
   ```powershell
   npm run dev
   npm run build
   ```

   The client is served at `http://localhost:5173`; the API listens at `http://localhost:5000`.
## What’s Included

Use `npm run build` to create the production client bundle. Start the API separately with `npm start` after setting its environment variables.

## What’s included

- Registration, login, password hashing, JWT-protected routes, and per-user data access
- Plant collection CRUD, search, category filtering, sorting, details, and image uploads
- Reminder CRUD, status/activity/date filters, completion history, cancellation, and recurring schedules
- A MongoDB-backed scheduler that checks due reminders every minute and deduplicates notification records by reminder occurrence
- Dashboard metrics and weekly/monthly charts computed from plant, reminder, and care-history records
- Notification history, read/unread actions, and browser notifications while the app is open and permission is granted

Browser notifications require a secure context (localhost is supported) and permission from the user. The server continues scheduling while the client is closed; due notifications are persisted and appear in the app on the next visit. Uploaded plant images are stored under `server/uploads` on the API host.
- **Authentication & Security**: Registration, login, bcrypt password hashing, JWT-protected REST routes, and per-user isolated data.
- **Plant Management**: Full CRUD, image uploads (`/uploads`), category filtering, search with `⌘ K` / `Ctrl+K` shortcut, health status tags, and sorting (A-Z or recently added).
- **Plant Details**: In-depth care guide (watering frequency, light, soil, fertilizer), recent care log history, and direct reminder completion from the plant details view.
- **Care Calendar & Reminders**: Filter by status (Today, Upcoming, Overdue, Completed), activity type, date range, custom recurring schedules (daily, weekly, every 2 weeks, monthly, custom interval), and cancellation.
- **Smart Scheduler**: Node-cron background worker checking due tasks every minute with deduplication and in-app / browser notifications.
- **Interactive Dashboard**: Metric counters, today's care list with quick completion, coming up queue, weekly watering rhythm area chart, monthly care bar chart, and 30-day care consistency gauge (Recharts).
- **Notifications Hub**: Notification history, mark as read, mark all read, deletion, and native browser push notifications.
