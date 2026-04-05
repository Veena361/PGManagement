# Smart PG Accommodation Management System (Next.js + Express + MongoDB)

This is a minimal-UI, cleanly-structured implementation of a Paying Guest (PG) accommodation management platform with:
- **Roles**: `ADMIN`, `OWNER`, `TENANT`
- **PG properties & rooms**: create listings, manage room capacity/availability
- **Search & filters**: location/search, room type, price range, amenities
- **Bookings**: tenant booking with capacity checks
- **Payments ledger**: simple monthly payment records
- **Complaints**: ticket-style complaints with status updates
- **Auth**: JWT stored in **httpOnly cookies** (server-set), role-based access

## Repo Structure
- `server/` Express API (MongoDB/Mongoose, auth cookies)
- `web/` Next.js app (minimal CSS, fetch calls with credentials)

---

## 1) Prereqs
- Node.js 18+
- MongoDB (local or Atlas)

---

## 2) Setup

### A) Server
```bash
cd server
cp .env.example .env
npm i
npm run dev
```

### B) Web
```bash
cd web
cp .env.example .env.local
npm i
npm run dev
```

Open:
- Web: http://localhost:3000
- API: http://localhost:5000

---

## 3) Environment Variables

### server/.env
- `MONGODB_URI=...`
- `JWT_SECRET=...`
- `COOKIE_NAME=pg_token`
- `CLIENT_ORIGIN=http://localhost:3000`

### web/.env.local
- `NEXT_PUBLIC_API_URL=http://localhost:5000`

---

## 4) Quick Roles
- Register as OWNER to add properties/rooms
- Register as TENANT to search & book
- Create ADMIN by updating a user in DB (`role: "ADMIN"`) or use the seed script.

---

## 5) Seed Admin (optional)
```bash
cd server
npm run seed:admin
```

---

## Notes
This project is intentionally **minimal UI**, focused on **clean APIs + correct behavior**.
