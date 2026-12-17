# MineSafe Milestone 6 — Existing Django API integration

This milestone connects the React frontend to the existing Django REST API. It does not create a second backend or invent endpoints.

## Frontend setup

The default API URL is `https://mine-safe.onrender.com`. To override it, copy `.env.example` to `.env.local` and set `VITE_MINESAFE_API_URL`.

## Use

1. Start the frontend with `npm run dev`.
2. Open `http://localhost:8080/` and go to **Settings**.
3. Sign in using the existing Django username and password. The frontend calls `POST /api/token/`.
4. Alerts are fetched from `GET /api/alerts/` immediately and every 20 seconds. A 401 triggers the existing `POST /api/token/refresh/` endpoint.
5. The Alerts page supports the existing acknowledge and resolve actions.
6. The Sensors page requests history for a real serial using `GET /api/sensors/{serial}/readings/`.

JWTs are held in `sessionStorage` for the current browser tab and cleared on sign-out. Credentials are not persisted.

## Required Django CORS configuration

The deployed API must allow the frontend origin. If the browser reports a CORS error, add `django-cors-headers` to the existing Django backend (if it is not already installed), then configure the exact frontend origins, for example:

```python
INSTALLED_APPS = [
    # ...
    "corsheaders",
]
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    # ... existing middleware
]
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",
    # Add the actual deployed frontend origin here.
]
```

Do not use `CORS_ALLOW_ALL_ORIGINS = True` for a deployed application. The browser must be able to send the `Authorization` header and JSON content type.

## Honest API boundaries

The current API provides JWT authentication, alerts, alert acknowledgement/resolution, reading ingestion, and reading history by sensor serial. It does **not** provide a sensor catalogue, mine-zone geometry, or 3D coordinates. Therefore:

- The frontend never invents registered sensor records.
- Sensor history requires a real serial entered by the operator.
- Alert-to-zone highlighting only occurs when the backend `zone` text matches a known fictional map zone name/code. Unmatched alerts remain visible in the Alerts page but are not assigned fabricated coordinates.
- A missing mapped alert is not represented as proof that a zone is safe.
- The frontend does not submit synthetic readings to the production API.

## Verification

Run:

```powershell
npm ci
npm run typecheck
npm run mine:build
npm run dev
```

Then sign in through Settings and check the Alerts and Sensors pages. If login fails with a browser CORS message, apply the Django CORS configuration above and redeploy the backend.


## Spatial mapping update — CO-001

For this fictional demonstration layout, backend zone `Level 2 Section 4` is explicitly mapped to the L2 `Northern extraction bay` (`proto-chamber`). Backend sensor serial `CO-001` is represented by a wall-mounted detector on the north side of that bay. This is a provisional visual mapping chosen for the demo; the API does not provide coordinates or a sensor catalogue. Active alerts for CO-001 drive the detector status lens, and active alerts for the mapped zone tint the bay footprint. Clicking the detector requests its real readings through the existing `/api/sensors/CO-001/readings/` endpoint.
