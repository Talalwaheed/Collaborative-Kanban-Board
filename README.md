#  Collaborative Kanban Board

A full-stack project management application that lets users organize workflows seamlessly — built with the MERN stack and Vite, featuring advanced drag-and-drop mechanics and a deeply nested, recursive subtask system.

##  Project Overview

This Kanban Board connects a fluid, state-driven React frontend to a secure, scalable Node.js backend. Users can create personalized workspaces, dynamically add custom workflow stages, and manage complex projects using infinitely nestable subtasks — without the lag typical of basic CRUD applications.

- **Optimistic UI Updates** — The React frontend updates instantly on interaction, while the positional state syncs securely with the backend in the background.
- **Recursive Subtask Architecture** — Subtasks can be nested inside subtasks, each inheriting full CRUD capabilities (renaming, descriptions, status toggles) from the parent task.
- **Dynamic State Synchronization** — A flexible MongoDB schema lets users scale their workspaces freely, initializing new columns and workflow stages instead of being locked into a rigid pipeline.
- **Secure Authentication & Routing** — A JWT-based login gateway routes authenticated users to a personalized dashboard, protects backend API routes, and persists sessions.
- **Comprehensive Task Controls** — Every task card is a standalone interactive component supporting real-time edits, rich descriptions, and one-click cleanup.

##  Architecture

```
User Interaction (drag-and-drop / task edit)
        ↓
Optimistic UI Update (React state reflects changes instantly)
        ↓
Express REST API (validates JWT, processes request)
        ↓
MongoDB (executes positional updates, saves data)
        ↓
Frontend Sync (confirms backend save, ensures data integrity)
```

##  Tech Stack

| Component          | Technology                     |
|---------------------|---------------------------------|
| Frontend Framework  | React.js (bootstrapped with Vite) |
| Backend API         | Node.js & Express.js            |
| Database            | MongoDB                         |
| Interactivity        | Native HTML5 Drag-and-Drop      |
| Authentication      | JSON Web Tokens (JWT) & bcrypt  |

##  Project Structure

```
kanban-board/
├── backend/
│   ├── models/        # Mongoose schemas (User, Board, List, Task)
│   ├── routes/        # Express API endpoints
│   ├── server.js      # Main server entry point
│   └── .env           # Backend environment variables
├── frontend/
│   ├── src/           # React components and assets
│   ├── index.html     # Vite entry point
│   └── vite.config.js # Vite configuration
└── README.md
```

##  Setup & Installation

### Prerequisites

- Node.js installed
- MongoDB (local instance or MongoDB Atlas URI)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/yourusername/kanban-board.git
cd kanban-board
```

### Step 2 — Configure Environment Variables

Create a `.env` file inside `backend/`:

```
MONGO_URI="your-mongodb-connection-string"
JWT_SECRET="your-super-secret-key"
PORT=5000
```

### Step 3 — Turn on the Backend

```bash
cd backend
npm install
node server.js
```

Wait for: `Server running on port 5000` and `MongoDB Connected`.

### Step 4 — Turn on the Frontend

```bash
cd frontend
npm install
npm run dev
```

Wait for the green **"VITE ready"** message.

### Step 5 — Launch the Application

Open your browser at **http://localhost:5173/**.

## ✨ Features

- ✅ Drag-and-drop boards with instant, zero-lag UI updates
- ✅ Infinitely nestable subtasks with full CRUD support
- ✅ Custom, user-defined workflow columns
- ✅ Secure JWT authentication with private workspaces
- ✅ Interactive task cards with inline editing
- ✅ One-click workspace cleanup

## 📄 License

Licensed under the MIT License — see the `LICENSE` file for details. Free to use, modify, and distribute with the original copyright and license notice included.

## 👨‍💻 Author

Muhammad Talal Bin Waheed
