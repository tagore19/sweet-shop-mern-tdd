# Sweet Shop Management System (MERN) — TDD-ready

This repository is a MERN implementation of a Sweet Shop management system **built with TDD in mind**.

## Features
- CRUD sweets (name, category, price, quantity, description)
- Purchase & Restock operations (transaction safe)
- Tests written first (Jest + Supertest for backend, Vitest + RTL for frontend)
- Uses mongodb-memory-server in backend tests (no external DB needed)
- GitHub Actions CI to run backend + frontend tests on push/PR
- Docker + docker-compose for local development (optional)

---

## Quickstart (local, without Docker)

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Run tests

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm test
```

---

## Development workflow

This repo was scaffolded for demonstration with tests included.  
Follow TDD workflow: **write a failing test → implement feature → make it pass → refactor.**

---

## Use of AI in Building This Project
- AI was used to **scaffold the project structure** (backend, frontend, CI, Docker).  
- Generated **starter code** for Express routes, Mongoose models, and React components.  
- Created **test suites first** (Jest + Supertest, Vitest + RTL) to enforce TDD.  
- Wrote the initial **GitHub Actions workflow** for automated testing.  
- Setup steps.  

> ⚠️ While AI helped bootstrap the repo, the expectation is that developers continue extending, reviewing, and refining features/tests in real TDD cycles.
