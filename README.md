# UniGig — Student Peer-to-Peer Gig Platform

## Tech Stack
- **Frontend**: React 18 + Vite + React Router + TailwindCSS
- **Backend**: Node.js + Express + JWT Auth
- **Database**: PostgreSQL + pg (node-postgres)
- **Payments**: Razorpay (pluggable)

---

## Project Structure

```
unigig/
├── backend/
│   ├── src/
│   │   ├── config/       db.js, razorpay.js
│   │   ├── middleware/   auth.js, upload.js
│   │   ├── routes/       auth.js, gigs.js, users.js, applications.js
│   │   ├── controllers/  authController.js, gigController.js ...
│   │   └── app.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/          axios client + endpoints
│   │   ├── components/   Navbar, GigCard, Modal ...
│   │   ├── context/      AuthContext
│   │   ├── pages/        Home, GigDetail, PostGig, Profile, Login, Register
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── database/
    └── schema.sql
```

---

## Quick Start

### 1. Database Setup
```bash
psql -U postgres
CREATE DATABASE unigig;
\c unigig
\i database/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # fill in your values
npm install
npm run dev                 # runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                 # runs on http://localhost:5173
```

---

## Environment Variables (backend/.env)
```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/unigig
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLIENT_URL=http://localhost:5173
```
