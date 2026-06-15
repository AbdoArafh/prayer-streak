# Prayer Streak Tracker

A React + Vite + Bun + SQLite application to track 5 daily prayers with a Saturday-start week.

## Features
- Auth (Email/Password)
- Daily Prayer Tracker (Alexandria, Egypt)
- Weekly View (Starting Saturday)
- Public Leaderboard
- Push Notifications for prayer times

## Getting Started

### 1. Install Dependencies
```bash
bun install
```

### 2. Initialize Database
```bash
bun run server/db/init.ts
```

### 3. Start the Backend
```bash
bun run server
```

### 4. Start the Frontend
```bash
bun run dev
```

## Tech Stack
- **Frontend**: React, Tailwind CSS, Shadcn UI, TanStack Query
- **Backend**: Bun (HTTP Server), SQLite (`bun:sqlite`)
- **Calculations**: `adhan-js`
