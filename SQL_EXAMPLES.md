# SQL Query Examples for ProjectFlow

This document contains SQL examples you can run directly in Supabase SQL Editor.

## Quick Queries

### Get All Users with Their Project Counts
```sql
SELECT 
  u.id,
  u.name,
  u.email,
  u.role,
  u.points,
  COUNT(DISTINCT p.id) as project_count,
  COUNT(DISTINCT t.id) as task_count
FROM users u
LEFT JOIN projects p ON u.id = ANY(p.members)
LEFT JOIN tasks t ON t.assigned_to = u.id
GROUP BY u.id, u.name, u.email, u.role, u.points
ORDER BY u.points DESC;
```

### Get Projects with Member Details
```sql
SELECT 
  p.id,
  p.title,
  p.category,
  p.status,
  p.progress,
  owner.name as owner_name,
  array_length(p.members, 1) as member_count,
  COUNT(DISTINCT t.id) as task_count,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as completed_tasks
FROM projects p
LEFT JOIN users owner ON owner.id = p.owner
LEFT JOIN tasks t ON t.project_id = p.id
GROUP BY p.id, owner.name, p.members
ORDER BY p.created_at DESC;
```

### Get Tasks with Assignee and Project Info
```sql
SELECT 
  t.id,
  t.title,
  t.status,
  t.priority,
  t.due_date,
  assignee.name as assignee_name,
  assignee.avatar as assignee_avatar,
  p.title as project_title,
  p.category as project_category
FROM tasks t
LEFT JOIN users assignee ON assignee.id = t.assigned_to
LEFT JOIN projects p ON p.id = t.project_id
ORDER BY t.created_at DESC;
```

### Get User Activity Summary
```sql
SELECT 
  u.id,
  u.name,
  COUNT(DISTINCT p.id) as projects_owned,
  COUNT(DISTINCT CASE WHEN u.id = ANY(p.members) THEN p.id END) as projects_member,
  COUNT(DISTINCT t.id) as tasks_assigned,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as tasks_completed,
  u.points
FROM users u
LEFT JOIN projects p ON u.id = p.owner OR u.id = ANY(p.members)
LEFT JOIN tasks t ON t.assigned_to = u.id
GROUP BY u.id, u.name, u.points;
```

### Get Projects Needing Attention (Low Progress)
```sql
SELECT 
  p.id,
  p.title,
  p.progress,
  p.deadline,
  COUNT(DISTINCT t.id) as total_tasks,
  COUNT(DISTINCT CASE WHEN t.status != 'done' THEN t.id END) as pending_tasks,
  CASE 
    WHEN p.deadline < NOW() THEN 'Overdue'
    WHEN p.deadline < NOW() + INTERVAL '7 days' THEN 'Due Soon'
    ELSE 'On Track'
  END as deadline_status
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
WHERE p.status = 'Active' AND p.progress < 50
GROUP BY p.id, p.title, p.progress, p.deadline
ORDER BY p.deadline ASC NULLS LAST;
```

### Get Most Active Collaborators
```sql
SELECT 
  u.id,
  u.name,
  u.avatar,
  COUNT(DISTINCT p.id) as projects_count,
  COUNT(DISTINCT t.id) as tasks_created,
  COUNT(DISTINCT m.id) as messages_sent,
  u.points
FROM users u
LEFT JOIN projects p ON u.id = ANY(p.members)
LEFT JOIN tasks t ON t.created_by = u.id
LEFT JOIN messages m ON m.user_id = u.id
GROUP BY u.id, u.name, u.avatar, u.points
ORDER BY (COUNT(DISTINCT p.id) + COUNT(DISTINCT t.id) + COUNT(DISTINCT m.id)) DESC
LIMIT 10;
```

### Get Project Statistics by Category
```sql
SELECT 
  p.category,
  COUNT(DISTINCT p.id) as total_projects,
  COUNT(DISTINCT CASE WHEN p.status = 'Active' THEN p.id END) as active_projects,
  AVG(p.progress) as avg_progress,
  COUNT(DISTINCT t.id) as total_tasks,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as completed_tasks
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
GROUP BY p.category
ORDER BY total_projects DESC;
```

### Get Overdue Tasks with Details
```sql
SELECT 
  t.id,
  t.title,
  t.due_date,
  t.priority,
  assignee.name as assignee_name,
  p.title as project_title,
  (NOW() - t.due_date) as days_overdue
FROM tasks t
LEFT JOIN users assignee ON assignee.id = t.assigned_to
LEFT JOIN projects p ON p.id = t.project_id
WHERE t.due_date < NOW() 
  AND t.status != 'done'
ORDER BY t.due_date ASC;
```

### Get Recent Activity Feed
```sql
(
  SELECT 
    'task' as activity_type,
    t.id,
    t.title as content,
    t.created_at,
    creator.name as user_name,
    creator.avatar as user_avatar,
    p.title as project_title
  FROM tasks t
  LEFT JOIN users creator ON creator.id = t.created_by
  LEFT JOIN projects p ON p.id = t.project_id
  WHERE t.created_at > NOW() - INTERVAL '7 days'
)
UNION ALL
(
  SELECT 
    'message' as activity_type,
    m.id,
    m.text as content,
    m.created_at,
    sender.name as user_name,
    sender.avatar as user_avatar,
    p.title as project_title
  FROM messages m
  LEFT JOIN users sender ON sender.id = m.user_id
  LEFT JOIN projects p ON p.id = m.project_id
  WHERE m.created_at > NOW() - INTERVAL '7 days'
)
ORDER BY created_at DESC
LIMIT 50;
```

### Get User Performance Metrics
```sql
SELECT 
  u.id,
  u.name,
  u.points,
  COUNT(DISTINCT p.id) as total_projects,
  COUNT(DISTINCT t.id) as tasks_assigned,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as tasks_completed,
  ROUND(
    COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END)::DECIMAL / 
    NULLIF(COUNT(DISTINCT t.id), 0) * 100, 
    2
  ) as completion_rate,
  COUNT(DISTINCT m.id) as messages_sent
FROM users u
LEFT JOIN projects p ON u.id = ANY(p.members)
LEFT JOIN tasks t ON t.assigned_to = u.id
LEFT JOIN messages m ON m.user_id = u.id
GROUP BY u.id, u.name, u.points
ORDER BY u.points DESC;
```

## Using SQL Functions

### Call Custom SQL Functions

```sql
-- Get user statistics
SELECT * FROM get_user_stats('00000000-0000-0000-0000-000000000001');

-- Get leaderboard
SELECT * FROM get_leaderboard(10);

-- Get project analytics
SELECT * FROM get_project_analytics('project-uuid-here');

-- Award points
SELECT award_user_points('user-uuid-here', 10);

-- Get user projects
SELECT * FROM get_user_projects('user-uuid-here');

-- Search projects
SELECT * FROM search_projects('react', 'user-uuid-here');
```

## Advanced Queries

### Get Project Timeline
```sql
SELECT 
  p.id,
  p.title,
  p.created_at as project_started,
  MIN(t.created_at) as first_task,
  MAX(t.created_at) as last_activity,
  COUNT(DISTINCT t.id) as total_tasks,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as completed_tasks
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
GROUP BY p.id, p.title, p.created_at
ORDER BY p.created_at DESC;
```

### Get Team Collaboration Stats
```sql
SELECT 
  p.id,
  p.title,
  array_length(p.members, 1) as team_size,
  COUNT(DISTINCT t.id) as tasks,
  COUNT(DISTINCT m.id) as messages,
  COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as completed_tasks,
  p.progress
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
LEFT JOIN messages m ON m.project_id = p.id
WHERE p.type = 'collaborative'
GROUP BY p.id, p.title, p.members, p.progress
ORDER BY team_size DESC;
```

## Tips

1. **Always use parameterized queries** when possible (via RPC functions)
2. **Use indexes** on frequently queried columns
3. **Limit results** with `LIMIT` for large datasets
4. **Use `EXPLAIN ANALYZE`** to optimize slow queries
5. **Test queries** in SQL Editor before using in code

## Performance Optimization

```sql
-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
```

