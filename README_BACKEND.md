# Express + MongoDB Backend Setup

This project now uses **Express.js** with **MongoDB Atlas** as the backend.

## Quick Start

### 1. Set Up MongoDB Atlas

Follow the guide in `MONGODB_SETUP.md` to:
- Create a MongoDB Atlas account
- Create a cluster
- Get your connection string

### 2. Configure Environment

Create `server/.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/projectflow
PORT=5000
```

### 3. Start the Backend Server

```bash
cd server
npm install
npm run dev
```

Server will run on `http://localhost:5000`

### 4. Configure Frontend

Create `.env` in the root directory:
```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start Frontend

```bash
npm run dev
```

## API Endpoints

### Base URL: `http://localhost:5000/api`

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `GET /users/:id/stats` - Get user statistics
- `GET /users/leaderboard/top?limit=10` - Get leaderboard
- `PUT /users/:id` - Update user
- `POST /users/:id/award-points` - Award points

### Projects
- `GET /projects?userId=xxx&type=personal` - Get projects
- `GET /projects/:id` - Get project with analytics
- `POST /projects` - Create project
- `PUT /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project
- `POST /projects/:id/join` - Join project
- `GET /projects/search/query?q=term` - Search projects

### Tasks
- `GET /tasks?projectId=xxx&status=done` - Get tasks
- `GET /tasks/:id` - Get task by ID
- `POST /tasks` - Create task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task

### Messages
- `GET /messages/project/:projectId` - Get project messages
- `POST /messages` - Create message
- `DELETE /messages/:id` - Delete message

### Notifications
- `GET /notifications/user/:userId` - Get user notifications
- `POST /notifications` - Create notification
- `PUT /notifications/:id/read` - Mark as read
- `PUT /notifications/user/:userId/read-all` - Mark all as read

## Project Structure

```
server/
├── index.js              # Main server file
├── config/
│   └── database.js       # MongoDB connection
├── models/               # Mongoose models
│   ├── User.js
│   ├── Project.js
│   ├── Task.js
│   ├── Message.js
│   └── Notification.js
└── routes/               # API routes
    ├── users.js
    ├── projects.js
    ├── tasks.js
    ├── messages.js
    ├── notifications.js
    └── auth.js
```

## Features

✅ RESTful API
✅ MongoDB Atlas integration
✅ Automatic project progress calculation
✅ User statistics
✅ Search functionality
✅ CORS enabled
✅ Error handling

## Next Steps

1. Add JWT authentication
2. Add input validation
3. Add rate limiting
4. Add file upload support
5. Add real-time with Socket.io

## Testing the API

Use tools like:
- **Postman**
- **Thunder Client** (VS Code extension)
- **curl** commands
- Browser (for GET requests)

Example:
```bash
# Get all users
curl http://localhost:5000/api/users

# Create a project
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Project","description":"Test","category":"Development","owner":"USER_ID"}'
```

