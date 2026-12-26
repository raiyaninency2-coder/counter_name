# jap counter


Responsive devotional Naam Jap web app with React + Vite frontend and Express + MySQL backend.

## Requirements
- Node.js 20+
- MySQL 8+

## Setup
1. Create database using `database/schema.sql` in MySQL Workbench.
2. Backend:
   - `cd backend`
   - copy `.env.example` to `.env` and fill MySQL/JWT settings
   - `npm install`
   - `npm run seed` (creates demo admin, sample gods and weekly shloks)
   - `npm run dev`
3. Frontend:
   - `cd frontend`
   - copy `.env.example` to `.env`
   - `npm install`
   - `npm run dev`

Frontend: http://localhost:5173
Backend: http://localhost:5000

Demo admin after seeding:
- Email: admin@heprabhu.local
- Password: ChangeMe123!
Change this password immediately for any real deployment.

## Included
- User registration/login and admin login (JWT in httpOnly cookie)
- Session tracking and logout endpoint
- User preferences, God gallery and custom image URL field
- Manual and automatic jap counter, 108 jap mala tracking
- Jap history/statistics
- Weekly shlok schedule and admin CRUD endpoints
- Admin overview and user/session/log views

## Notes
- This is a runnable starter/MVP, not a production-audited service.
- Image upload is represented by image URL input for now; connect Multer + Cloudinary later.
- Browser audio requires a user gesture; automatic mode may be throttled/backgrounded by browsers.
- A browser forcibly closed cannot reliably send a logout event. Session expiry/last_seen should be used for accurate activity reporting.
- Add HTTPS, rate limiting, validation, backups and stronger operational security before public launch.
