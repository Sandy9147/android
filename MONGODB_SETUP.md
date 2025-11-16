# MongoDB Atlas Setup Guide

## Step 1: Create MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Try Free" or "Sign Up"
3. Create your account

## Step 2: Create a Cluster

1. After signing in, click "Build a Database"
2. Choose **FREE** tier (M0)
3. Select a cloud provider and region (choose closest to you)
4. Click "Create"
5. Wait 3-5 minutes for cluster to be created

## Step 3: Create Database User

1. Go to **Database Access** (left sidebar)
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and password (save these!)
5. Set privileges to "Read and write to any database"
6. Click "Add User"

## Step 4: Whitelist IP Address

1. Go to **Network Access** (left sidebar)
2. Click "Add IP Address"
3. For development, click "Allow Access from Anywhere" (0.0.0.0/0)
   - **Note**: For production, use specific IPs
4. Click "Confirm"

## Step 5: Get Connection String

1. Go to **Database** (left sidebar)
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<database>` with `projectflow` (or your choice)

Example:
```
mongodb+srv://username:your-password@cluster0.xxxxx.mongodb.net/projectflow?retryWrites=true&w=majority
```

## Step 6: Configure Environment Variables

1. In the `server` folder, create a `.env` file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and add your connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/projectflow?retryWrites=true&w=majority
   PORT=5000
   ```

## Step 7: Seed Initial Data (Optional)

Run this in MongoDB Compass or Atlas Data Explorer to create default users:

```javascript
use projectflow;

db.users.insertMany([
  {
    name: "Sandesh Sharma",
    email: "sandesh@example.com",
    avatar: "👨‍💻",
    role: "Developer",
    points: 250
  },
  {
    name: "Lalit Varma",
    email: "lalit@example.com",
    avatar: "👨‍💼",
    role: "Manager",
    points: 180
  },
  {
    name: "Anisha Mandol",
    email: "anisha@example.com",
    avatar: "👩‍🎨",
    role: "Designer",
    points: 320
  },
  {
    name: "Visal G",
    email: "visal@example.com",
    avatar: "👨‍🔬",
    role: "Researcher",
    points: 200
  },
  {
    name: "Rishi",
    email: "rishi@example.com",
    avatar: "👩‍🚀",
    role: "Innovator",
    points: 290
  }
]);
```

## Step 8: Start the Server

```bash
cd server
npm run dev
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/:id/stats` - Get user statistics
- `GET /api/users/leaderboard/top` - Get leaderboard
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/award-points` - Award points

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/join` - Join project
- `GET /api/projects/search/query?q=term` - Search projects

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Messages
- `GET /api/messages/project/:projectId` - Get project messages
- `POST /api/messages` - Create message
- `DELETE /api/messages/:id` - Delete message

### Notifications
- `GET /api/notifications/user/:userId` - Get user notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/user/:userId/read-all` - Mark all as read

## Troubleshooting

### Connection Issues
- Check your connection string has correct password
- Verify IP address is whitelisted
- Check cluster is running (not paused)

### Authentication Errors
- Verify database user credentials
- Check user has read/write permissions

### Port Already in Use
- Change PORT in `.env` file
- Or kill process using port 5000

## Next Steps

1. **Add Authentication**: Implement JWT tokens
2. **Add Validation**: Use express-validator
3. **Add Rate Limiting**: Use express-rate-limit
4. **Add Logging**: Use morgan or winston
5. **Add Testing**: Use Jest or Mocha

## MongoDB Compass (Optional)

Download [MongoDB Compass](https://www.mongodb.com/products/compass) to:
- View your data visually
- Run queries
- Manage collections
- Import/export data

