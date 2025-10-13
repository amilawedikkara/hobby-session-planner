# 🎯 Hobby Session Planner & Attendance App

A full-stack web application to organize and attend hobby sessions such as sports practices, study groups, or board game nights.

Built with **React (TypeScript)** frontend and **Node.js + Express (TypeScript)** backend, deployed on **Render**, and powered by **PostgreSQL**.

---

## 🚀 Live Demo

- 🌐 Frontend: [https://hobby-session-planner.onrender.com](https://hobby-session-planner.onrender.com)
- ⚙️ Backend API: [https://hobby-session-backend.onrender.com](https://hobby-session-backend.onrender.com)

---

## 🧩 Features

### Core Functionality

✅ Create, view, and list sessions  
✅ Public and private session types  
✅ Attendance registration with unique personal codes  
✅ Management code for editing/deleting sessions  
✅ Real-time participant counts  
✅ Database-powered persistence (PostgreSQL)

### Extended Features

⭐ **Map Integration:** Display session locations using Leaflet + OpenStreetMap  
⭐ **Full Deployment:** Both backend and frontend deployed on Render  
⭐ **Responsive Design:** Works on both desktop and mobile screens

---

## 🛠️ Tech Stack

| Layer      | Technology                                       |
| ---------- | ------------------------------------------------ |
| Frontend   | React (TypeScript), React Router, Bootstrap      |
| Backend    | Node.js, Express, TypeScript                     |
| Database   | PostgreSQL                                       |
| Deployment | Render (3 services: frontend, backend, database) |
| Maps       | Leaflet + OpenStreetMap                          |

---

## 🧱 Project Structure

hobby-session-planner/
│
├── backend/
│ ├── src/
│ │ ├── index.ts # Express app entry
│ │ ├── routes/
│ │ │ ├── sessionRoutes.ts
│ │ │ └── attendanceRoutes.ts
│ │ ├── db.ts # PostgreSQL connection
│ │ └── utils.ts
│ ├── package.json
│ ├── tsconfig.json
│ └── .env
│
├── frontend/
│ ├── src/
│ │ ├── App.tsx
│ │ ├── components/
│ │ ├── pages/
│ │ │ ├── SessionList.tsx
│ │ │ ├── CreateSession.tsx
│ │ │ └── SessionDetails.tsx
│ ├── vite.config.ts
│ └── package.json
│
└── README.md

---

## ⚙️ Local Development Setup

> ⚡ **Note:** The project is fully deployed on Render.  
> The local setup steps below are included for demonstration and verification purposes only.

### 1️⃣ Clone the repository

git clone https://github.com/amilawedikkara/hobby-session-planner.git
cd hobby-session-planner

2️⃣ Setup backend

cd backend
npm install
npm run build
npm start
Backend runs by default on http://localhost:3000

Create .env file:

DATABASE_URL=postgres://USER:PASSWORD@HOST:PORT/DBNAME?sslmode=require
FRONTEND_ORIGIN=http://localhost:4000
PORT=3000

3️⃣ Setup frontend

cd ../frontend
npm install
npm run dev
Frontend runs by default on http://localhost:4000

🧭 How It Works
Create a Session:

Fill title, description, date, time, location, and type (public/private).

The app generates a management link with a secret code.

Example: /session/2/manage?code=8jet6cmoakr

Join a Session:

Attendees click “I’m going” and get a personal attendance code to leave later.

Manage Attendance:

Using the management link, the creator can view and remove attendees.

Map Display:

Each session location appears on an interactive Leaflet map.

🌍 Deployment Overview
This project runs as three Render services:

Service Type Region URL
hobby-session-planner Static Frontend Global https://hobby-session-planner.onrender.com
hobby-session-backend Node Backend Oregon https://hobby-session-backend.onrender.com
hobby-session-db PostgreSQL 17 Oregon Internal network only

🧪 Testing (Locally)
Ensure PostgreSQL is running and accessible.
Then test endpoints like:

GET /sessions

POST /sessions

DELETE /sessions/:id

GET /sessions/by-code/:code

Or open the frontend → create a session → join/leave → check participant count.

🧑‍💻 Author
Amila Wedikkara
Built as part of Final Exercise – Hobby Session Planner & Attendance App (OAMK Web Development Course 2025).

📜 License
MIT License – feel free to use and adapt.

🔍 AI assistance (ChatGPT) was used for debugging and deployment guidance.
All final implementations and logic were written, tested, and explained by the student.
