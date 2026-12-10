# PrepForge AI

Production-ready full-stack technical interview & campus placement preparation platform for MERN Stack Developers and Software Engineers (100% JavaScript ES6+).

## Architecture
- **Frontend (`client/`):** React 18, Vite (code-split chunks), React Router, Redux Toolkit, Tailwind CSS, Axios, Recharts, Monaco Editor, Socket.io-client.
- **Backend (`server/`):** Node.js, Express.js (ESM MVC + Service Layer), MongoDB + Mongoose, JWT + bcryptjs + RBAC, Socket.io, express-validator.
- **Sandboxed Runner (`sandbox-runner/`):** Isolated Piston-compatible HTTP microservice using Node `--permission` (zero filesystem/child-process access) or Docker `--network none` containers.

## Local Development Setup

### 1. Seed Database
```bash
cd server
cp .env.example .env
npm install
npm run seed:phase1
npm run seed:phase2
npm run seed:phase3
npm run seed:dsa
npm run seed:cases
npm run seed:qa
```

### 2. Run Services
```bash
# Terminal 1: Isolated Sandbox Runner (port 5002)
cd sandbox-runner && npm start

# Terminal 2: Backend API (port 5001)
cd server && npm run dev

# Terminal 3: Frontend (port 5173)
cd client && npm install && npm run dev
```

### 3. Docker Compose (Production Stack)
```bash
docker compose up --build
```
- Web App: `http://localhost:3000`
- Backend API: `http://localhost:5001/api/v1`

### 4. Tests & API Docs
- Run automated tests: `npm --prefix server test`
- Postman Collection: [PrepForge-AI.postman_collection.json](docs/PrepForge-AI.postman_collection.json)

### Demo Accounts
- **Student:** `student@prepforge.ai` / `Student@1234`
- **Admin:** `admin@prepforge.ai` / `Admin@1234`
