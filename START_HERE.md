# Spot On Top: how to run it on your computer

## What you need
- **Node.js 20 or 22 (LTS)**: download from https://nodejs.org. Check with `node -v`.
- An internet connection for the first setup (it downloads the packages).

## 1. Set up (one time)
Open a terminal **in this folder** (the one with this file) and run:

```bash
npm run setup
```

This installs the website and backend packages and creates two local settings files:
- `.env`: the website talks to the local backend at http://localhost:3000
- `server/.env`: local server settings with a **new random admin password** (printed at the end, also saved in `server/.env` as `ADMIN_PASS`)

Existing `.env` files are never overwritten. Locally, emails are **printed in the terminal**, never sent.

## 2. Start
```bash
npm run start:all
```

| What | Address |
|---|---|
| Website | http://localhost:5173 |
| Admin panel | http://localhost:5173/admin (user `admin`, password from step 1) |
| Backend check | http://localhost:3000/healthz |

Press **Ctrl+C** to stop both.

## Other commands
| Command | What it does |
|---|---|
| `npm run test:backend` | Runs all backend tests (expects "ALL TESTS PASSED" twice) |
| `npm run dev` | Website only |
| `npm run server` | Backend only |
| `npm run build` | Production build of the website into `dist/` |

## Demo vs live numbers
The site starts in **demo** mode (numbers tagged "Sample data · demo"). To see real numbers only:
Admin → **Numbers** → **Switch to live**. In live mode the weekly vote is empty until real brands are added in Admin → **Vote brands**.

## Launch settings (21 Dec)
- **Enquiry-only booking**: no UPI or Razorpay details are shown or emailed. Turn payments on later with
  `ONLINE_PAYMENTS_ON = true` in `src/config/features.js` and `BOOKING_MODE=payments` in `server/.env`.
- For the live server, do NOT reuse the local `server/.env`: see `server/.env.example` and `SpotOnTop-extras/docs/UPDATE_14_DEC_2026.md` (next to this folder).

## If something goes wrong
- **"Port 3000/5173 already in use"**: another copy is running. Close it, or restart the computer.
- **Install error mentioning better-sqlite3 or node-gyp**: use Node.js 20 or 22 LTS, delete `server/node_modules`, run `npm run setup` again.
- **Website shows demo data only, forms fail**: check `.env` has `VITE_API_BASE_URL=http://localhost:3000` and the backend is running.
