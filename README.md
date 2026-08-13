# Wildwatch — citizen wildlife & forest reporting

Wildwatch is a mobile-first React web app for reporting injured animals, illegal logging, wildlife sightings, and other forest concerns. Citizens submit a photograph and precise location; public reports appear live on a shared map while authorised department staff can review, resolve, delete, and export them.

## What is included

- Camera-friendly report form with image validation, optional description, anonymous reporting, GPS capture, and draggable map fallback.
- Cloudinary unsigned image upload (the browser never receives an API secret).
- Firestore report store and `onSnapshot` real-time map updates.
- Colour-coded Leaflet pins, image popups, and type/status/date filters.
- `/admin` email/password sign-in, client-side department allowlist, status management, spam deletion, sortable list, and CSV export.
- Firestore rules that permit validated public report creation/read access and reserve edits/deletes for specific department emails.

## Quick start

1. Install [Node.js LTS](https://nodejs.org/) (version 20.19+ recommended).
2. In this folder, install dependencies and start the local server:

   ```bash
   npm install
   npm run dev
   ```

3. Copy `.env.example` to a new `.env` file and complete the values described below. Restart the Vite server after changing `.env`.

The app renders before setup, but clearly shows configuration notices instead of attempting malformed uploads or database calls.

## Cloudinary setup (photo storage)

1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. In **Settings → Upload → Upload presets**, add an upload preset.
3. Set its **Signing Mode** to **Unsigned**. This is intentional: an unsigned preset is the safe client-side mechanism for this no-backend MVP. Never put a Cloudinary API secret in `.env` files prefixed with `VITE_`.
4. Copy the cloud name and preset name to:

   ```dotenv
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   VITE_CLOUDINARY_UPLOAD_PRESET=wildlife_reports
   ```

5. In the preset, restrict allowed formats (for example `jpg,jpeg,png,webp`), set a 5 MB maximum, and optionally force an upload folder such as `wildlife-reports`. These preset restrictions are important because the upload endpoint is public.

## Firebase setup (database and staff sign-in)

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Register a web app and copy its Firebase configuration into `.env`:

   ```dotenv
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

   `VITE_FIREBASE_STORAGE_BUCKET` is included because Firebase provides it in the web config; this project intentionally does **not** use Firebase Storage.

3. Create a Firestore Database. Do not leave it in test mode for a production deployment.
4. To enable the department view, open **Authentication → Sign-in method** and enable **Email/Password**. Create (or let staff create) the required department accounts.
5. Add the staff email addresses to the app's comma-separated allowlist:

   ```dotenv
   VITE_ADMIN_EMAILS=forest.officer@example.gov,supervisor@example.gov
   ```

6. Edit `firestore.rules`: replace `replace-with-admin@example.gov` with the exact same staff email address(es). The client allowlist controls the UI only; Firestore rules are the actual protection for updates and deletes.
7. Deploy the rules from the project folder:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use YOUR_PROJECT_ID
   firebase deploy --only firestore:rules
   ```

## Firestore schema

The application writes documents to `reports` in this form:

```js
{
  type: 'injured_animal' | 'illegal_logging' | 'sighting' | 'other',
  description: string, // up to 500 characters
  imageUrl: string,
  imagePublicId: string,
  location: { lat: number, lng: number },
  reporterName: string, // name or "Anonymous"
  status: 'pending' | 'reviewed' | 'resolved',
  createdAt: Timestamp
}
```

The provided rules require the server timestamp on creation and permit only `pending` status for public writes. This prevents public users from creating reports already marked resolved or modifying an existing report.

## Deploying the app

Before building, configure the same environment variables in your host's dashboard. Variables beginning with `VITE_` are bundled into the browser, so only use client-safe values there. Firebase web configuration and an unsigned Cloudinary preset name are expected to be public; secrets are not.

### Firebase Hosting

```bash
npm run build
firebase init hosting # choose: use existing project, public directory "dist", SPA rewrite: yes
firebase deploy --only hosting
```

`firebase.json` is already configured for the `dist` folder and single-page routes such as `/admin`.

### Vercel

Import the repository, use the Vite preset, add every variable from `.env` under **Settings → Environment Variables**, then deploy. Vercel automatically builds with `npm run build`.

## Safety and privacy notes

- Do not publicly expose exact locations of endangered or poached species. Consider rounding coordinates or restricting their map visibility in a later version.
- This MVP allows public report creation. Cloudinary preset restrictions plus the Firestore validation reduce abuse but do not replace moderation or rate limiting.
- The Delete action removes the Firestore document only. Removing the Cloudinary asset would require a trusted server-side function, because an API secret must never be exposed in the browser.
