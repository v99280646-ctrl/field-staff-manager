# Field Staff Manager

Mobile-first employee portal for assigned field jobs and attendance. It uses the `colaber-backend` staff APIs; no demo job or attendance records are bundled in the UI.

## Configure

Create a local `.env` file based on `.env.example` and set `VITE_API_BASE_URL` to the backend origin. For local backend development, the default is `http://localhost:3000`.
The backend must allow the portal origin for credentialed CORS requests. The object-storage bucket must also allow browser `PUT` requests from the portal origin so attendance photos can be uploaded using presigned URLs. Camera and geolocation access require HTTPS outside localhost.

## Staff Access

An administrator opens HR & Payroll staff, adds or edits a staff member, and sets a password in **Staff app access**. The staff record needs a valid phone number or email and must be active. Re-entering a password resets an existing login and invalidates its active sessions.
The attendance settings page has independent switches for required device location, attendance selfie, and work-site photo. Disabled requirements remain optional in the app. Each account's API policy is checked again when check-in or check-out is submitted.

## API

- `POST /field_staff/auth/login`, `POST /field_staff/auth/logout`, `GET /field_staff/auth/me`
- `GET /field_staff/jobs` with optional `date`, `status`, `search`, and nearest-sort coordinates
- `PATCH /field_staff/jobs/:orderId/assignments/:assignmentId/status` with `in_progress` or `completed`
- `GET /field_staff/attendance`, `POST /field_staff/attendance/check-in`, `POST /field_staff/attendance/check-out`
- `POST /field_staff/admin/staff/:staffId/credentials` for administrator password provisioning/reset
- `POST /upload/aws/s3/presigned_url` for attendance evidence uploads

The app stores its short-lived access token in tab-scoped session storage. Refresh tokens remain in the backend's HttpOnly cookie.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```
