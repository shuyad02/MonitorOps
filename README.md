# Distributed Resource Monitoring Platform

A production-ready monitoring platform for collecting system metrics from multiple servers and displaying them on a centralized Next.js dashboard. 

## Features
- **Centralized Dashboard**: Real-time metrics visualization using Recharts.
- **Python Agent**: Lightweight metrics collector using `psutil`.
- **Alerting Engine**: Automatically flags critical resource usage (CPU > 90%, RAM > 90%, Disk > 95%).
- **Authentication**: JWT-based Role Based Access Control (Admin, Viewer).
- **Scalable Backend**: Built with Django REST Framework and PostgreSQL.
- **Modern Frontend**: Built with Next.js 15, Tailwind CSS, and Shadcn UI components.

## Project Structure
- `/backend`: Django REST Framework API
- `/frontend`: Next.js 15 Dashboard
- `/agent`: Python Monitoring Agent

## Installation & Deployment

### Option A: The Easy Way (Docker) 🐳
The fastest way to run MonitorOps in production is using Docker.
1. Ensure Docker and Docker Compose are installed on your server.
2. In the root directory, configure your `.env` variables inside `backend/.env`.
3. Run the complete stack:
   ```bash
   docker-compose up -d --build
   ```
4. Access the Dashboard at `http://localhost:3000`.

### Option B: Manual Setup

**1. Backend Setup**
1. Install Python 3.10+ and PostgreSQL/SQLite.
2. Navigate to `/backend`.
3. Create a virtual environment: `python -m venv venv` and activate it.
4. Install dependencies: `pip install -r requirements.txt`.
5. Set up `.env` using `.env.example` as a template.
6. Run migrations: `python manage.py migrate`.
7. Start the server: `python manage.py runserver`

**2. Frontend Setup**
1. Install Node.js 18+.
2. Navigate to `/frontend`.
3. Install dependencies: `npm ci`
4. Start the server: `npm run dev` (or `npm run build` && `npm run start` for production).

### Agent Setup (For Client Servers)
1. Deploy the `/agent` directory to the target server you want to monitor.
2. Install dependencies: `pip install -r requirements.txt`.
3. Generate a JWT Token via the Dashboard / API.
4. Update `config.json` with the assigned `server_id` and the token.
5. Run the agent: `python agent.py` (Best practice: configure as a `systemd` service).

## Security Best Practices
- Ensure the API is served over HTTPS in production.
- Use strong database passwords and secure the `SECRET_KEY` in environment variables.
- The Python agent requires valid JWT tokens to push metrics. Issue long-lived tokens securely.

## Testing
- Navigate to the `backend` directory.
- Run tests using `pytest backend/` to execute unit and API tests.
