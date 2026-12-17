# EstateHub – Property Management System

EstateHub is a full-stack Property Management System built with a Node.js/Express REST API, PostgreSQL, Prisma ORM, and a React Native (Expo) mobile application.

---

## Table of Contents

- [1. Project Overview & Objectives](#1-project-overview--objectives)
- [2. Features Implemented](#2-features-implemented)
- [3. Technologies & Dependencies](#3-technologies--dependencies)
- [4. System Architecture](#4-system-architecture)
- [5. Complete Project Folder Structure](#5-complete-project-folder-structure)
- [6. Prerequisites](#6-prerequisites)
- [7. Installation Instructions](#7-installation-instructions)
- [8. Backend Environment Configuration](#8-backend-environment-configuration)
- [9. PostgreSQL Setup & Prisma Migrations](#9-postgresql-setup--prisma-migrations)
- [10. Admin Account Seeding](#10-admin-account-seeding)
- [11. Sample Property Seeding](#11-sample-property-seeding)
- [12. Backend Startup Instructions](#12-backend-startup-instructions)
- [13. Mobile Application Startup Instructions](#13-mobile-application-startup-instructions)
- [14. Connecting a Physical Android Device via LAN IP](#14-connecting-a-physical-android-device-via-lan-ip)
- [15. API Endpoint Documentation](#15-api-endpoint-documentation)
- [16. Swagger Documentation](#16-swagger-documentation)
- [17. Authentication & Authorization](#17-authentication--authorization)
- [18. Current Limitations & Unimplemented Features](#18-current-limitations--unimplemented-features)
- [19. Security & Git Hygiene](#19-security--git-hygiene)

---

## 1. Project Overview & Objectives

EstateHub provides:
- A secure, layered **backend API** for user authentication, role-based access control (`USER` and `ADMIN`), and property CRUD operations backed by PostgreSQL.
- A **React Native (Expo) mobile client** for public property discovery, allowing users to browse listings, search by title or location, and inspect full property details.

---

## 2. Features Implemented

### Backend (`backend/`)
- **Authentication:** User registration (`POST /api/auth/register`), login (`POST /api/auth/login`), and authenticated profile retrieval (`GET /api/auth/me`).
- **Role-Based Authorization:** `ADMIN` role enforcement on property creation, updates, and deletion; public access for property browsing.
- **Property Management:** `GET /api/properties`, `GET /api/properties/:id`, `POST /api/properties`, `PUT /api/properties/:id`, and `DELETE /api/properties/:id`.
- **Validation & Error Handling:** Zod validation for request bodies and UUID route parameters, plus centralized JSON error responses without leaking stack traces.
- **Database & Seeding:** Prisma 6.19.3 schema (`User`, `Property`, `UserRole` enum), singleton client, development-only admin seed (`seed:admin`), and idempotent 6-property Lagos sample seed (`seed:properties`).
- **API Documentation:** OpenAPI 3.0.3 specification served via Swagger UI at `/api-docs`.

### Mobile (`mobile/`)
- **Property Listing Screen (`PropertyListScreen`):**
  - Branded **EstateHub** header with listing count badge.
  - Real-time client-side search by property title or location with a clear button (`SearchBar`).
  - Reusable `PropertyCard` displaying primary image (with fallback placeholder when no valid image exists), title, location, and Nigerian Naira (`₦`) formatted price.
  - Loading, connection error (with retry), empty state, and pull-to-refresh support.
- **Property Details Screen (`PropertyDetailsScreen`):**
  - Receives the selected property object from `PropertyListScreen` via React Navigation.
  - Displays prominent hero image (with fallback), interactive horizontal image gallery when multiple images are available, price in `₦`, title, location, optional `Listed by` name, full description, and a back navigation button.

*(Note: Authentication and admin CRUD exist on the backend API only; the mobile app currently provides public property browsing and details viewing.)*

---

## 3. Technologies & Dependencies

### Backend (`backend/package.json`)
- **Runtime & Framework:** Node.js (ES Modules), Express (`^5.3.0`)
- **Database & ORM:** PostgreSQL, Prisma (`6.19.3` / `@prisma/client`)
- **Security & Auth:** `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `dotenv` (`^18.0.10`)
- **Validation:** `zod` (`^4.6.7`)
- **Documentation:** `swagger-ui-express` (`^5.0.1`), `swagger-jsdoc` (`^6.3.0`)
- **Dev Tooling:** `nodemon` (`^3.1.14`)

### Mobile (`mobile/package.json`)
- **Framework:** React Native (`0.88.2`), Expo (`~58.1.4`), React (`19.3.0`), `expo-status-bar` (`~58.0.6`)
- **Navigation:** `@react-navigation/native` (`^7.5.4`), `@react-navigation/native-stack` (`^7.21.3`), `react-native-screens` (`~4.31.0`), `react-native-safe-area-context` (`~5.11.1`)
- **Networking:** `axios` (`^1.22.0`)

---

## 4. System Architecture

### Backend Layered Flow
```text
HTTP Request
  -> Express App (src/app.js)
    -> Route (src/routes/*.routes.js)
      -> Auth / Role Middleware (authenticate, authorizeRoles)
      -> Zod Validation Middleware (validate, validateParams)
      -> Controller (src/controllers/*.controller.js)
        -> Service (src/services/*.service.js)
          -> Prisma Singleton (src/config/prisma.js)
            -> PostgreSQL
    -> Centralized Error Handler (src/middleware/error.middleware.js)
```

### Mobile Client Flow
```text
App.js (SafeAreaProvider)
  -> AppNavigator.js (Native Stack: PropertyList, PropertyDetails)
    -> PropertyListScreen.js
      -> propertyService.js -> api.js (Axios + EXPO_PUBLIC_API_URL) -> GET /api/properties
      -> SearchBar.js & PropertyCard.js
    -> PropertyDetailsScreen.js (reads route.params.property)
```

---

## 5. Complete Project Folder Structure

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
│   │   │   ├── seedAdmin.js
│   │   │   └── seedProperties.js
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
│   ├── package.json
│   └── prisma.config.ts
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
│   ├── .gitignore
│   ├── App.js
│   ├── app.json
│   ├── index.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## 6. Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **PostgreSQL** (local or remote instance)
- **Expo Go** on a physical Android/iOS phone (or Android Emulator / iOS Simulator)

---

## 7. Installation Instructions

```bash
# Install backend dependencies
cd backend
npm install

# Install mobile dependencies
cd ../mobile
npm install
```

---

## 8. Backend Environment Configuration

Create `backend/.env` based on `backend/.env.example` (never commit `backend/.env`):

```env
# Server configuration
PORT=5000
NODE_ENV=development

# PostgreSQL connection string
DATABASE_URL="postgresql://<db_user>:<db_password>@localhost:5432/<db_name>?schema=public"

# JWT configuration
JWT_SECRET="replace_with_a_secure_random_secret"
JWT_EXPIRES_IN="1d"

# Development-only admin seeding
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace_with_a_strong_password"
ADMIN_NAME="System Admin"
```

---

## 9. PostgreSQL Setup & Prisma Migrations

1. Create the PostgreSQL database (if it does not exist):
   ```sql
   CREATE DATABASE estatehub;
   ```
2. Generate the Prisma Client and apply migrations from `backend/`:
   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate deploy
   ```

---

## 10. Admin Account Seeding

Because public registration (`POST /api/auth/register`) always assigns the `USER` role, seed an `ADMIN` account in development using `backend/.env` (`ADMIN_EMAIL` and `ADMIN_PASSWORD`):

```bash
cd backend
npm run seed:admin
```

This script hashes the password with `bcryptjs`, upserts the `ADMIN` record, and refuses to execute if `NODE_ENV === 'production'`.

---

## 11. Sample Property Seeding

After seeding the admin account, populate PostgreSQL with 6 realistic Lagos sample properties across **Lekki Phase 1**, **Ikeja GRA**, **Yaba**, **Surulere**, **Ajah**, and **Victoria Island** (associated with the seeded `ADMIN` user):

```bash
cd backend
npm run seed:properties
```

`seedProperties.js` uses Prisma `upsert` with deterministic UUIDs so running it multiple times updates records without creating duplicates, and refuses to run if `NODE_ENV === 'production'`.

---

## 12. Backend Startup Instructions

From `backend/`:

```bash
# Development server (auto-reload with nodemon)
npm run dev

# Production server
npm start
```

The server binds to `0.0.0.0` on `PORT` (default `5000`).

---

## 13. Mobile Application Startup Instructions

From `mobile/`:

```bash
# Start Expo development server
npm start

# Optional platform shortcuts
npm run android
npm run ios
npm run web
```

---

## 14. Connecting a Physical Android Device via LAN IP

`localhost` and `10.0.2.2` on a physical Android phone do not reach your PC. To connect Expo Go on a physical phone:

1. Connect both your PC and Android phone to the **same Wi-Fi network** (or mobile hotspot).
2. Find your PC's current IPv4 address:
   - Windows: `ipconfig` (or `Get-NetIPAddress -AddressFamily IPv4`)
   - macOS/Linux: `ifconfig` or `ip addr`
3. Create `mobile/.env` with your current LAN IP:
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000/api
   ```
4. *(Windows Firewall)* Ensure your Wi-Fi network profile is set to `Private` and allow inbound TCP port `5000` for Private networks in an elevated PowerShell:
   ```powershell
   Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private
   New-NetFirewallRule -DisplayName "EstateHub Backend API (TCP 5000 Private)" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow -Profile Private
   ```
5. Start Expo with a cleared Metro cache so `EXPO_PUBLIC_API_URL` is freshly bundled:
   ```bash
   cd mobile
   npx expo start -c
   ```
6. Verify in your phone's browser that `http://<YOUR_LAN_IP>:5000/api/health` and `http://<YOUR_LAN_IP>:5000/api/properties` return JSON before opening the app in Expo Go.

---

## 15. API Endpoint Documentation

Protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns API running status (`200`) |
| `POST` | `/api/auth/register` | Public | Registers a new `USER` account and returns user + JWT (`201`, `400`, `409`) |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns user + JWT (`200`, `400`, `401`) |
| `GET` | `/api/auth/me` | Authenticated (`USER` / `ADMIN`) | Returns the authenticated user profile (`200`, `401`) |
| `GET` | `/api/properties` | Public | Lists all properties ordered by newest first (`200`) |
| `GET` | `/api/properties/:id` | Public | Retrieves a property by UUID (`200`, `400`, `404`) |
| `POST` | `/api/properties` | Authenticated (`ADMIN`) | Creates a property linked to the authenticated admin (`201`, `400`, `401`, `403`) |
| `PUT` | `/api/properties/:id` | Authenticated (`ADMIN`) | Partially or fully updates a property by UUID (`200`, `400`, `401`, `403`, `404`) |
| `DELETE` | `/api/properties/:id` | Authenticated (`ADMIN`) | Deletes a property by UUID (`200`, `400`, `401`, `403`, `404`) |

---

## 16. Swagger Documentation

With the backend running, open Swagger UI at:

- `http://localhost:5000/api-docs`

---

## 17. Authentication & Authorization

- **Password Security:** Passwords are hashed with `bcryptjs` (12 salt rounds) before storage and stripped from all API responses.
- **JWT Verification:** `authenticate` (`src/middleware/auth.middleware.js`) extracts the Bearer token, verifies it against `JWT_SECRET`, and attaches the sanitized user record to `req.user`.
- **Role Enforcement:** `POST /api/auth/register` always creates `USER` accounts. `authorizeRoles('ADMIN')` (`src/middleware/role.middleware.js`) restricts `POST`, `PUT`, and `DELETE` on `/api/properties` to `ADMIN` users, returning `403` for `USER` accounts and `401` for unauthenticated requests.
- **Public Browsing:** `GET /api/properties` and `GET /api/properties/:id` are public so the mobile app can display listings without requiring login.

---

## 18. Current Limitations & Unimplemented Features

- **No mobile authentication or admin UI:** The mobile app does not include login, registration, or admin property creation/edit/delete screens.
- **No image upload:** Properties store external image URLs (`images: string[]`); file/image upload handling is not implemented.
- **Client-side search only:** `PropertyListScreen` filters fetched properties in memory; server-side pagination, sorting, and query filtering are not implemented.
- **Partial test coverage:** `/api/health`, `/api/docs`, unauthenticated `401` guards, `400` validation errors, `404` missing property responses, seed production guards, and mobile JS/JSX syntax parsing have been verified; full end-to-end authenticated `POST`/`PUT`/`DELETE` property CRUD against PostgreSQL and interactive Expo device runtime testing have not yet been executed in full.

---

## 19. Security & Git Hygiene

- `.gitignore` excludes `node_modules/`, `.env`, `.env.*` (except `.env.example`), `.expo/`, `dist/`, and `build/`.
- Never commit `backend/.env`, `mobile/.env`, database credentials, `JWT_SECRET`, or admin passwords.
- Always replace placeholder values in `.env.example` with strong, unique secrets before running in any shared or production environment.
