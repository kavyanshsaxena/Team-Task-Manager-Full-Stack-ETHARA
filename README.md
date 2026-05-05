# 🚀 TaskFlow — Team Task Manager (Full-Stack)

A modern, feature-rich team task management application built with the MERN stack (MongoDB, Express, React, Node.js). Create projects, assign tasks, and track progress with role-based access control.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Tech Stack](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Tech Stack](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tech Stack](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens&logoColor=white)
![Deploy](https://img.shields.io/badge/Railway-Deployed-0B0D0E?logo=railway&logoColor=white)

---

## ✨ Features

### Authentication
- 🔐 Signup & Login with JWT authentication
- 🔒 Secure password hashing with bcrypt
- 🛡️ Protected routes with token verification

### Project Management
- 📁 Create, edit, and delete projects
- 🎨 Color-coded project cards with progress tracking
- 👥 Add/remove team members with role-based access

### Task Management
- 📋 Kanban board with **drag-and-drop** functionality
- 🏷️ Priority levels: Low, Medium, High, Urgent
- 📊 Status workflow: To Do → In Progress → Review → Done
- 📅 Due date tracking with overdue alerts
- 👤 Task assignment to team members

### Dashboard
- 📈 Real-time statistics (total tasks, in-progress, completed, overdue)
- 📋 My upcoming tasks list
- ⚠️ Overdue task alerts
- 🕐 Recent activity feed

### Role-Based Access Control
- **Admin**: Full project control (edit, delete, manage members)
- **Member**: Create tasks, update assigned tasks

### UI/UX
- 🌙 Modern dark theme with glassmorphism design
- ✨ Smooth micro-animations and transitions
- 📱 Fully responsive (desktop, tablet, mobile)
- 🎯 Intuitive drag-and-drop Kanban board

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (Glassmorphism) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| HTTP Client | Axios |
| Notifications | React Hot Toast |
| Deployment | Railway |

---

## 📂 Project Structure

```
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth context (React Context API)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   └── utils/           # Helper functions
│   └── index.html
├── server/                  # Express backend
│   ├── config/              # Database configuration
│   ├── controllers/         # Route handlers
│   ├── middleware/           # Auth & role middleware
│   ├── models/              # Mongoose schemas
│   └── routes/              # API route definitions
└── package.json             # Root build scripts
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login & get JWT token |
| GET | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/projects` | Get user's projects | Member |
| POST | `/api/projects` | Create project | Auth |
| GET | `/api/projects/:id` | Get project details | Member |
| PUT | `/api/projects/:id` | Update project | Admin |
| DELETE | `/api/projects/:id` | Delete project | Admin |
| POST | `/api/projects/:id/members` | Add member | Admin |
| DELETE | `/api/projects/:id/members/:userId` | Remove member | Admin |

### Tasks
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/tasks/dashboard` | Dashboard data | Auth |
| GET | `/api/tasks/project/:projectId` | Get project tasks | Member |
| POST | `/api/tasks/project/:projectId` | Create task | Member |
| PUT | `/api/tasks/:id` | Update task | Member |
| DELETE | `/api/tasks/:id` | Delete task | Admin/Creator |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search?q=` | Search users |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/kavyanshsaxena/Team-Task-Manager-Full-Stack-ETHARA.git
cd Team-Task-Manager-Full-Stack-ETHARA
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

3. **Install dependencies**
```bash
npm run install:all
```

4. **Run development servers**
```bash
# Terminal 1: Start backend
npm run dev:server

# Terminal 2: Start frontend
npm run dev:client
```

5. **Open** `http://localhost:3000`

---

## 🌐 Deployment (Railway)

1. Push code to GitHub
2. Go to [Railway Dashboard](https://railway.app)
3. Create new project → Deploy from GitHub repo
4. Add MongoDB service (Railway Add-on)
5. Set environment variables:
   - `MONGO_URI` — from Railway MongoDB
   - `JWT_SECRET` — your secret key
   - `NODE_ENV` — `production`
6. Railway auto-detects build & start scripts
7. Generate domain → Your app is live! 🎉

---

## 📄 License

MIT License — feel free to use this project for learning and development.

---

**Built with ❤️ by Kavyansh Saxena**
