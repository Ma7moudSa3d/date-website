# Romantic Date Website (Next.js + Node backend)

A playful, romantic interactive website with:
- A strict `YES / NO` first screen
- A fixed NO button (does not move/disappear)
- Rotating thought-bubble messages (~50)
- Location selection screen
- Final confirmation screen
- Backend persistence (PostgreSQL via Drizzle)
- Email notification (Nodemailer)

## Tech Stack
- Next.js (App Router)
- React + TypeScript
- Tailwind-enabled global CSS
- PostgreSQL + Drizzle ORM
- Nodemailer

## Environment Variables
Create/update `.env` with:

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db

# SMTP (required for email sending)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@example.com
SMTP_PASS=your_app_password_or_smtp_password
SMTP_FROM=your_email@example.com
```

> Email recipient is fixed as requested: `mahmoudmohammedsaad72@gmail.com`.

## Run
```bash
npm install
npx drizzle-kit push
npm run dev
```

## Flow
1. First screen asks: **“Could you go on a date with me?”**
2. `NO` shows a thought bubble with sequential playful messages.
3. `YES` opens location selection:
   - المعادي
   - وسط البلد
   - الكربة
4. On location click, backend saves the choice and attempts sending email.
5. Final screen shows: **It's a date! ❤️** and **Thursday at [location]**.

## Backend Endpoint
- `POST /api/date-response`
  - Payload:
    ```json
    {
      "accepted": true,
      "location": "المعادي"
    }
    ```
  - Saves to `date_requests` table and sends email via SMTP.
