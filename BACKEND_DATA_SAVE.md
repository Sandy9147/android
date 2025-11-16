# Backend Data Persistence Guide

## ✅ All Project Data is Saved to MongoDB Backend

This document confirms that **ALL** project-related data is automatically saved to the MongoDB backend when the API is connected.

### Data Saved to Backend:

#### 1. **Projects** ✅
- **Create Project**: Saved via `POST /api/projects`
  - Title, description, category, priority, deadline
  - Owner, members, type, status, progress
  - **Points**: Owner earns 10 points automatically
  
- **Update Project**: Saved via `PUT /api/projects/:id`
  - All project fields can be updated
  - Progress is automatically calculated and saved
  
- **Delete Project**: Saved via `DELETE /api/projects/:id`
  - Project and all related data deleted

#### 2. **Tasks** ✅
- **Create Task**: Saved via `POST /api/tasks`
  - Title, assignedTo, createdBy, status, priority, dueDate
  - **Points**: Creator earns 3 points automatically
  
- **Update Task**: Saved via `PUT /api/tasks/:id`
  - Status changes (todo → inprogress → done)
  - **Points**: Completing task earns 15 points automatically
  - Project progress automatically recalculated and saved
  
- **Delete Task**: Saved via `DELETE /api/tasks/:id`

#### 3. **Messages** ✅
- **Create Message**: Saved via `POST /api/messages`
  - ProjectId, userId, text, timestamp
  - All project members get notifications

#### 4. **Notifications** ✅
- **Create Notification**: Saved via `POST /api/notifications`
  - UserId, type, message, projectId, read status
  - Automatically created for:
    - Project creation
    - Task assignments
    - Collaboration requests
    - Task completions
    - Points earned
  
- **Mark Read**: Saved via `PUT /api/notifications/:id/read`
- **Mark All Read**: Saved via `PUT /api/notifications/user/:userId/read-all`

#### 5. **Collaboration Requests** ✅
- **Create Request**: Saved via `POST /api/collaboration-requests`
  - ProjectId, requesterId, ownerId, status, message
  - All team members get notifications
  
- **Accept Request**: Saved via `POST /api/collaboration-requests/:id/accept`
  - Updates request status
  - Adds requester to project members
  - **Points**: Owner gets 5 points, Requester gets 10 points
  
- **Reject Request**: Saved via `POST /api/collaboration-requests/:id/reject`

#### 6. **Users & Points** ✅
- **Award Points**: Saved via `POST /api/users/:id/award-points`
  - Points automatically updated in database
  - Leaderboard automatically reflects changes

### Automatic Backend Operations:

1. **Project Progress Calculation**:
   - Automatically calculated when tasks are completed
   - Saved to database via `PUT /api/projects/:id` with progress value

2. **Points System**:
   - All points are automatically saved to user records
   - No manual point updates needed

3. **Real-time Sync**:
   - All changes are immediately saved to MongoDB
   - Data persists across sessions
   - Multiple users see updates in real-time

### Data Flow:

```
Frontend Action → API Call → MongoDB Save → Response → Frontend Update
```

**Example: Creating a Project**
1. User clicks "Create Project"
2. Frontend calls `api.projects.create(projectData)`
3. Backend saves to MongoDB via `POST /api/projects`
4. Backend awards 10 points to owner
5. Backend creates notification
6. Response returned to frontend
7. Frontend updates UI with new project

### Verification:

To verify data is saved, check MongoDB:
```javascript
// In MongoDB Compass or Atlas
use projectflow;

// Check projects
db.projects.find().pretty();

// Check tasks
db.tasks.find().pretty();

// Check messages
db.messages.find().pretty();

// Check notifications
db.notifications.find().pretty();

// Check users and points
db.users.find().pretty();
```

### Important Notes:

- ✅ **All data is saved automatically** when `VITE_API_URL` is configured
- ✅ **No localStorage fallback** when API is connected
- ✅ **All operations are atomic** - data is saved before UI updates
- ✅ **Points are calculated and saved automatically**
- ✅ **Project progress is calculated and saved automatically**

No manual save operations needed - everything is handled by the backend API!

