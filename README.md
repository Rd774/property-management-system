# EstateHub – Property Management System

EstateHub is a full-stack Property Management System consisting of a RESTful Node.js/Express backend API backed by PostgreSQL and Prisma ORM, paired with a React Native (Expo) mobile application for discovering and viewing property listings.

---

## Table of Contents

- [1. Project Overview & Objectives](#1-project-overview--objectives)
- [2. Key Implemented Features](#2-key-implemented-features)
- [3. Technology Stack](#3-technology-stack)
- [4. Project Folder Structure](#4-project-folder-structure)
- [5. Prerequisites & Installation](#5-prerequisites--installation)
- [6. Backend Environment Configuration](#6-backend-environment-configuration)
- [7. Database Creation & Prisma Migrations](#7-database-creation--prisma-migrations)
- [8. Admin Account Seeding](#8-admin-account-seeding)
- [9. Running the Project Locally](#9-running-the-project-locally)
  - [Backend Startup](#backend-startup)
  - [Mobile Startup (Including Physical Android Device LAN IP)](#mobile-startup-including-physical-android-device-lan-ip)
- [10. API Endpoint Documentation](#10-api-endpoint-documentation)
- [11. Swagger Documentation](#11-swagger-documentation)
- [12. Current Limitations & Unverified Functionality](#12-current-limitations--unverified-functionality)
- [13. Security Notes](#13-security-notes)

---

## 1. Project Overview & Objectives

EstateHub is designed to separate public property discovery on mobile from authenticated, role-restricted property administration on the backend:

- **Backend API:** Provides user authentication, role-based access control (`USER` and `ADMIN`), request validation, centralized error handling, and interactive OpenAPI/Swagger documentation.
- **Mobile Application:** Provides a clean, responsive React Native interface for browsing property listings, searching by title or location, and viewing detailed property information.

---

## 2. Key Implemented Features

### Backend (`backend/`)
- **Authentication & Authorization:**
  - User registration (`USER` role enforced server-side) and login with `bcryptjs` password hashing and JWT bearer tokens.
  - Protected profile endpoint (`GET /api/auth/me`) via `authenticate` middleware.
  - Role-based authorization (`authorizeRoles('ADMIN')`) restricting property creation, updates, and deletion to administrators.
- **Property Management:**
  - Public read endpoints (`GET /api/properties`, `GET /api/properties/:id`) and admin-only write endpoints (`POST`, `PUT`, `DELETE`).
  - Zod schema validation for request bodies and UUID route parameters.
  - Prisma ORM integration using a singleton client and PostgreSQL.
- **Developer Tooling:**
  - Development-only admin seed script (`npm run seed:admin`) guarded against running when `NODE_ENV=production`.
  - Swagger UI API documentation mounted at `/api-docs`.

### Mobile (`mobile/`)
- **Property Discovery (`PropertyListScreen`):**
  - Fetches listings from `GET /api/properties` via a shared Axios client.
  - Displays property cards with primary image (plus a fallback placeholder when no valid image is available), title, location, and price formatted in Nigerian Naira (`₦`).
  - Client-side search filtering by title or location with a clear action.
  - Loading, error (with retry), empty, and pull-to-refresh states.
- **Property Details (`PropertyDetailsScreen`):**
  - Displays the selected property passed via React Navigation (`PropertyList` → `PropertyDetails`).
  - Shows primary hero image with fallback, interactive horizontal gallery when multiple images exist, formatted price, title, location, optional `Listed by` metadata, full description, and a back navigation control.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Mobile** | React Native, Expo, JavaScript (ES6+), React Navigation (Native Stack), Axios |
| **Backend** | Node.js, Express.js (ES Modules), Zod, Swagger (`swagger-jsdoc`, `swagger-ui-express`) |
| **Database & ORM** | PostgreSQL, Prisma ORM (`6.19.3`) |
| **Security & Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv` |

---

## 4. Project Folder Structure

```text
property-management-system/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   │   ├── prisma.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   └── property.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   ├── role.middleware.js
│   │   │   └── validate.middleware.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   └── property.routes.js
│   │   ├── scripts/
│   │   │   └── seedAdmin.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   └── property.service.js
│   │   ├── utils/
│   │   │   └── appError.js
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   └── property.validator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PropertyCard.js
│   │   │   └── SearchBar.js
│   │   ├── constants/
│   │   │   ├── config.js
│   │   │   └── theme.js
│   │   ├── hooks/
│   │   ├── navigation/
│   │   │   └── AppNavigator.js
│   │   ├── screens/
│   │   │   ├── PropertyDetailsScreen.js
│   │   │   └── PropertyListScreen.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── propertyService.js
│   │   └── utils/
│   │       └── formatters.js
│   ├── App.js
│   ├── app.json
│   ├── index.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## 5. Prerequisites & Installation

### Prerequisites
- **Node.js** (v18+ recommended; verified with v24.12.0) and **npm**
- **PostgreSQL** (running locally or accessible via connection string)
- **Expo Go** app on a physical Android/iOS device, or an Android Emulator / iOS Simulator

### Install Dependencies

From the repository root:

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Install mobile dependencies
cd ../mobile
npm install
```

---

## 6. Backend Environment Configuration

Create `backend/.env` (never commit this file). You can start from `backend/.env.example` and add your database and seed placeholders:

```env
# Server configuration
PORT=5000
NODE_ENV=development

# PostgreSQL connection string
DATABASE_URL="postgresql://<db_user>:<db_password>@localhost:5432/<db_name>?schema=public"

# JWT configuration
JWT_SECRET="replace_with_a_long_random_secret"
JWT_EXPIRES_IN="1d"

# Development-only admin seeding (used by `npm run seed:admin`)
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace_with_a_strong_password"
ADMIN_NAME="System Admin"
```

---

## 7. Database Creation & Prisma Migrations

1. Ensure PostgreSQL is running and create the target database (if it does not already exist):

   ```sql
   CREATE DATABASE estatehub;
   ```

2. From `backend/`, generate the Prisma client and apply migrations:

   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate deploy
   ```

   *(During active schema development, `npx prisma migrate dev` can be used instead of `migrate deploy`.)*

---

## 8. Admin Account Seeding

Public registration (`POST /api/auth/register`) always assigns the `USER` role. To create or update an `ADMIN` account in development:

1. Ensure `NODE_ENV` is **not** `production` and `ADMIN_EMAIL` / `ADMIN_PASSWORD` are set in `backend/.env`.
2. Run the seed script from `backend/`:

   ```bash
   cd backend
   npm run seed:admin
   ```

The script hashes the password with `bcryptjs`, upserts the user with `role: 'ADMIN'`, and refuses to run if `NODE_ENV === 'production'`.

---

## 9. Running the Project Locally

### Backend Startup

From `backend/`:

```bash
# Development mode (auto-restarts on file changes via nodemon)
npm run dev

# Production mode
npm start
```

By default, the API listens on `http://localhost:5000`.

### Mobile Startup (Including Physical Android Device LAN IP)

By default, `mobile/src/constants/config.js` resolves `API_URL` as:
- `process.env.EXPO_PUBLIC_API_URL` (when set), otherwise:
- `http://10.0.2.2:5000/api` on Android emulators
- `http://localhost:5000/api` on iOS Simulator and Web

#### Using a Physical Android Phone (Expo Go)
`localhost` and `10.0.2.2` on a physical phone do **not** point to your development machine. Configure `EXPO_PUBLIC_API_URL` with your computer's local network (LAN) IPv4 address:

1. Find your machine's LAN IPv4 address (for example, `ipconfig` on Windows or `ifconfig`/`ip addr` on macOS/Linux — e.g. `192.168.1.50`).
2. Ensure your phone and computer are on the **same Wi-Fi network** and that port `5000` is allowed through your local firewall.
3. Create `mobile/.env`:

   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000/api
   ```

4. Start Expo from `mobile/`:

   ```bash
   cd mobile
   npm start
   ```

   Scan the QR code with **Expo Go** (or run `npm run android`, `npm run ios`, or `npm run web` for emulators/web).

---

## 10. API Endpoint Documentation

All responses use JSON. Protected endpoints require the HTTP header:
`Authorization: Bearer <token>`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check verifying the API is running (`200`) |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account (`name`, `email`, `password`) (`201`, `400`, `409`) |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`, returning user + JWT (`200`, `400`, `401`) |
| `GET` | `/api/auth/me` | Authenticated (`USER` / `ADMIN`) | Return the currently authenticated user profile (`200`, `401`) |
| `GET` | `/api/properties` | Public | Retrieve all properties ordered by newest first (`200`) |
| `GET` | `/api/properties/:id` | Public | Retrieve a single property by UUID (`200`, `400`, `404`) |
| `POST` | `/api/properties` | Admin only (`ADMIN`) | Create a property associated with the authenticated admin (`201`, `400`, `401`, `403`) |
| `PUT` | `/api/properties/:id` | Admin only (`ADMIN`) | Update one or more fields of an existing property (`200`, `400`, `401`, `403`, `404`) |
| `DELETE` | `/api/properties/:id` | Admin only (`ADMIN`) | Delete a property by UUID (`200`, `400`, `401`, `403`, `404`) |

---

## 11. Swagger Documentation

When the backend server is running, interactive OpenAPI 3.0.3 documentation is available at:

- **Swagger UI:** `http://localhost:5000/api-docs` (replace `5000` with your configured `PORT` if changed)

---

## 12. Current Limitations & Unverified Functionality

- **End-to-end property CRUD & auth flows:** Authenticated `POST /api/auth/register`, `POST /api/auth/login`, and `ADMIN` `POST`/`PUT`/`DELETE /api/properties` requests have not yet been executed end-to-end against a live PostgreSQL database in this workspace.
- **Mobile runtime testing:** Mobile source files have been verified via static inspection and syntax parsing, but the Expo app has not yet been launched and tested interactively on an Android/iOS emulator or physical device.
- **Mobile authentication & admin UI:** The mobile app currently implements public property browsing and details viewing only; mobile login/registration and admin property management screens are not implemented.
- **Image handling:** Properties accept image URLs (`images: string[]`); file/image upload endpoints are not implemented.
- **Search & pagination:** Property search is performed client-side on the fetched list; server-side pagination and query filtering are not implemented.

---

## 13. Security Notes

- **Never commit `.env` files or secrets:** `backend/.env` and any `mobile/.env` files containing credentials, `JWT_SECRET`, `DATABASE_URL`, or `ADMIN_PASSWORD` must remain excluded via `.gitignore` and never be committed to version control.
- **Use strong secrets:** Replace all placeholder values in `.env.example` with unique, cryptographically strong secrets before running locally or deploying.
- **Production seeding restriction:** Do not run `seedAdmin.js` in production; the script enforces a `NODE_ENV === 'production'` guard to prevent accidental credential overwrites.
- **Role enforcement:** Public registration always assigns `USER`; `ADMIN` privileges are enforced server-side via JWT verification and `authorizeRoles('ADMIN')`.
