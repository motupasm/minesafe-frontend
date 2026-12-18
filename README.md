# MineSafe — Frontend

**An interactive mine safety monitoring platform with a 3D underground mine environment.**

MineSafe is a mine safety monitoring application designed to provide a visual overview of underground mining operations, sensor conditions, and safety alerts.

The frontend combines an interactive 3D mine environment with monitoring dashboards and analytics, allowing users to inspect mine levels, explore spatially mapped sensors, and monitor safety conditions through a central interface.

## Live Application

- **Frontend:** https://minesafe-frontend.vercel.app
- **Backend API:** https://mine-safe.onrender.com
- **API Documentation:** https://mine-safe.onrender.com/api/docs

## Features

### Interactive 3D Mine Environment
- Three underground mine levels.
- Interactive 3D mine visualisation using React Three Fiber and Three.js.
- Spatially positioned sensor markers.
- Mine level navigation and camera controls.
- Visibility controls for operational and physical map layers.
- Sensor inspection through interactive markers.
- Desktop and mobile-specific 3D model assets.

### Monitoring Dashboard
- Overview of registered sensors.
- Recent sensor reporting activity.
- Active safety alerts.
- Sensor availability and reporting status.
- Alert severity summaries.
- Automatic data synchronisation.

### Sensor Health
- Sensor catalogue and operational status.
- Latest available sensor readings.
- Sensor freshness indicators.
- Associated mine zones.
- Active alert information.
- Historical reading access.

### Analytics
- Sensor selection and historical data inspection.
- Reading history visualisation.
- Interactive charts.
- Time-based monitoring of sensor readings.

### Alert Management
- Active alert monitoring.
- Alert severity levels.
- Alert acknowledgement and resolution.
- Escalation visibility.
- Synchronisation with the backend API.

### User Interface
- Responsive desktop and mobile layouts.
- Light, dark and system appearance modes.
- Navigation between application sections.
- Interactive inspection panels.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend framework | React |
| Language | TypeScript |
| Build tooling | Vite |
| Routing | TanStack Router |
| Styling | Tailwind CSS |
| State management | Zustand |
| 3D visualisation | Three.js, React Three Fiber, Drei |
| Charts | Recharts |
| Authentication | JWT / Better Auth client integration |
| Backend integration | Django REST Framework API |
| Deployment | Vercel |

## Architecture

MineSafe uses a separate frontend and backend architecture.

```text
                  MineSafe
                     |
          +----------+----------+
          |                     |
       Frontend               Backend
          |                     |
    React + TypeScript      Django REST API
          |                     |
    3D Mine Interface       PostgreSQL
    Monitoring UI                |
    Analytics                Sensor Data
    Alert Interface          Alert Management
          |                     |
          +------ HTTP API -----+
```

The frontend communicates with the Django REST API to retrieve sensor information, historical readings and alerts.

Authenticated operations use JWT access tokens.

The 3D mine environment provides spatial context for the monitoring interface by associating visual sensor markers with registered backend sensors and mine zones.

## Project Structure

The project is organised around the following main directories:

```text
src/
├── components/       # Reusable UI and application components
├── lib/              # Shared utilities and authentication
├── monitoring/       # Monitoring state, API integration and data logic
├── mine/             # Mine layout and spatial definitions
├── scene/            # 3D scene and mine visualisation
├── routes/           # Application pages and routing
└── styles.css        # Global styles and theme definitions

public/
└── mine/             # 3D mine GLB assets

scripts/              # Build and utility scripts
tools/                # Mine geometry generation tools
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/motupasm/minesafe-frontend.git
```

### 2. Navigate into the project

```bash
cd minesafe-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

```env
VITE_MINESAFE_API_URL=https://mine-safe.onrender.com
VITE_AUTH_ENABLED=true
```

The application uses the deployed backend URL by default when `VITE_MINESAFE_API_URL` is not provided.

Optional environment configuration:

```env
VITE_STUN_URLS=
```

Use the appropriate STUN configuration only if the application's related connectivity functionality is required.

Never commit secrets or private credentials to the repository.

### 5. Start the development server

```bash
npm run dev
```

The development server runs at:

http://localhost:8080

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate a production build |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test` | Run available tests |
| `npm run lint` | Run code linting |
| `npm run format` | Format project code |
| `npm run mine:build` | Generate the 3D mine geometry assets |

## Backend Integration

The frontend connects to the separate MineSafe Django REST Framework backend.

The integration supports:

- JWT authentication and token refresh.
- Sensor catalogue retrieval.
- Sensor reading retrieval.
- Historical sensor data.
- Alert retrieval.
- Alert acknowledgement.
- Alert resolution.
- Periodic monitoring data synchronisation.

Backend repository and implementation are maintained separately from this frontend repository.

## 3D Mine Assets

The underground mine environment uses GLB models stored in:

```text
public/mine/
```

Three mine levels are provided, with separate desktop and mobile model variants.

The application selects model assets according to the viewport width to reduce the amount of geometry loaded on smaller devices.

The mine geometry is generated using the project's mine generation tooling.

## Deployment

The frontend is deployed through Vercel.

Production URL:

https://minesafe-frontend.vercel.app

The backend is deployed separately on Render.

Frontend environment variables should be configured in the Vercel project settings before deployment.

## Important Project Notes

MineSafe is a software prototype demonstrating mine safety monitoring concepts and interactive spatial visualisation.

- The 3D mine environment represents a prototype mine layout.
- Sensor positions are mapped to corresponding demonstration mine zones.
- Sensor readings and alert thresholds are used for demonstration and software testing.
- The project does not currently represent a certified mine safety system or a production deployment connected to physical mine sensors.

It should not be used to make real-world mining safety decisions.

## Author

**Survive Mashao Motupa**

Computer Science Student | Backend & Security Enthusiast

- GitHub: https://github.com/motupasm
- Portfolio: https://survivemotupa.netlify.app
- LinkedIn: Survive Motupa

---

*MineSafe — Visualising underground mine operations and safety monitoring through an interactive digital environment.*
