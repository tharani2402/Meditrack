# MediCare – Patient Management System

A technical-round starter implementation using React, Redux Toolkit, NestJS, PostgreSQL, TypeORM and Razorpay Test Mode.

## Requirements
- Node.js 20+
- PostgreSQL
- npm
- Razorpay test account (optional until payments are tested)

## 1. Database
Create a PostgreSQL database:
```sql
CREATE DATABASE medicare_db;
```

## 2. Backend setup
```bash
cd backend
cp .env.example .env
```
Edit `.env` with your PostgreSQL username/password and a long JWT secret.
For payment testing, add Razorpay Test Key ID and Secret. Never put the Razorpay secret in frontend code.

Then:
```bash
npm install
npm run start:dev
```
Backend: http://localhost:3000
Swagger docs: http://localhost:3000/api/docs

The backend creates tables through TypeORM `synchronize` in development. Use migrations in production.

## 3. Create a demo user
After backend starts, register a user:
```bash
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Demo User\",\"email\":\"demo@example.com\",\"password\":\"Demo@12345\"}"
```
PowerShell users can also use Postman. Then sign in from the frontend.

## 4. Frontend setup
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend: http://localhost:5173

## 5. Razorpay
- Create a Razorpay account and use Test Mode keys.
- Put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`.
- `VITE_RAZORPAY_KEY_ID` in `frontend/.env` may contain the public Key ID only.
- The backend creates orders and verifies the payment signature.
- Use Razorpay's test payment details from its official documentation.
- For production, implement webhooks, idempotency, HTTPS, migrations, rate limiting and stronger audit logging.

## Implemented modules
- JWT register/login and guarded API routes
- Dashboard summary
- Patient create/read/update/delete and server-side search/filter
- Bill create/read/update/delete
- Razorpay order creation and signature verification
- Payment history

## Important notes
This is a practical technical-round starter, not a certified clinical or production system. Do not enter real patient data. Production healthcare software needs privacy/security review, access control, audit trails, backups, encryption, retention policies and applicable regulatory compliance.
