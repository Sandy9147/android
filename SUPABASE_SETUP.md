# Supabase Setup Guide

## Step 1: Create Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: ProjectFlow (or your choice)
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to you
5. Click "Create new project"
6. Wait 2-3 minutes for setup

## Step 2: Get API Keys

1. In your Supabase project, go to **Settings** → **API**
2. Copy:
   - **Project URL** (under "Project URL")
   - **anon public** key (under "Project API keys")

## Step 3: Configure Environment Variables

1. Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and add your keys:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 4: Create Database Tables

Go to **SQL Editor** in Supabase and run this SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar TEXT,
  role TEXT,
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT DEFAULT 'Medium',
  deadline TIMESTAMP,
  owner UUID REFERENCES users(id) ON DELETE CASCADE,
  members UUID[] DEFAULT ARRAY[]::UUID[],
  type TEXT DEFAULT 'personal',
  status TEXT DEFAULT 'Active',
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  status TEXT DEFAULT 'todo',
  priority TEXT DEFAULT 'Medium',
  due_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner);
CREATE INDEX IF NOT EXISTS idx_projects_members ON projects USING GIN(members);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_messages_project ON messages(project_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, read);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allow all for now - customize based on your needs)
CREATE POLICY "Allow all operations on users" ON users
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on projects" ON projects
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on tasks" ON tasks
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on messages" ON messages
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on notifications" ON notifications
  FOR ALL USING (true) WITH CHECK (true);

-- Insert default users
INSERT INTO users (id, name, email, avatar, role, points) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Alice Johnson', 'alice@example.com', '👩‍💻', 'Developer', 250),
  ('00000000-0000-0000-0000-000000000002', 'Bob Smith', 'bob@example.com', '👨‍💼', 'Manager', 180),
  ('00000000-0000-0000-0000-000000000003', 'Carol Davis', 'carol@example.com', '👩‍🎨', 'Designer', 320),
  ('00000000-0000-0000-0000-000000000004', 'David Wilson', 'david@example.com', '👨‍🔬', 'Researcher', 200),
  ('00000000-0000-0000-0000-000000000005', 'Emma Brown', 'emma@example.com', '👩‍🚀', 'Innovator', 290)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- SQL FUNCTIONS & STORED PROCEDURES
-- ============================================

-- Function: Get user statistics
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS TABLE (
  total_projects INTEGER,
  active_projects INTEGER,
  completed_tasks INTEGER,
  pending_tasks INTEGER,
  total_points INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(DISTINCT p.id)::INTEGER as total_projects,
    COUNT(DISTINCT CASE WHEN p.status = 'Active' THEN p.id END)::INTEGER as active_projects,
    COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END)::INTEGER as completed_tasks,
    COUNT(DISTINCT CASE WHEN t.status != 'done' THEN t.id END)::INTEGER as pending_tasks,
    COALESCE(u.points, 0)::INTEGER as total_points
  FROM users u
  LEFT JOIN projects p ON u.id = ANY(p.members)
  LEFT JOIN tasks t ON t.assigned_to = u.id
  WHERE u.id = user_uuid
  GROUP BY u.id, u.points;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get project progress
CREATE OR REPLACE FUNCTION calculate_project_progress(project_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  total_tasks INTEGER;
  completed_tasks INTEGER;
  progress_percent INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_tasks
  FROM tasks
  WHERE project_id = project_uuid;
  
  IF total_tasks = 0 THEN
    RETURN 0;
  END IF;
  
  SELECT COUNT(*) INTO completed_tasks
  FROM tasks
  WHERE project_id = project_uuid AND status = 'done';
  
  progress_percent := ROUND((completed_tasks::DECIMAL / total_tasks::DECIMAL) * 100);
  RETURN progress_percent;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Auto-update project progress when task status changes
CREATE OR REPLACE FUNCTION update_project_progress()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE projects
  SET progress = calculate_project_progress(NEW.project_id),
      updated_at = NOW()
  WHERE id = NEW.project_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Auto-update progress on task changes
CREATE TRIGGER task_status_change_trigger
  AFTER INSERT OR UPDATE OF status ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_project_progress();

-- Function: Get leaderboard
CREATE OR REPLACE FUNCTION get_leaderboard(limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
  id UUID,
  name TEXT,
  email TEXT,
  avatar TEXT,
  role TEXT,
  points INTEGER,
  rank_position BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id,
    u.name,
    u.email,
    u.avatar,
    u.role,
    u.points,
    ROW_NUMBER() OVER (ORDER BY u.points DESC) as rank_position
  FROM users u
  ORDER BY u.points DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get project analytics
CREATE OR REPLACE FUNCTION get_project_analytics(project_uuid UUID)
RETURNS TABLE (
  total_tasks INTEGER,
  completed_tasks INTEGER,
  in_progress_tasks INTEGER,
  todo_tasks INTEGER,
  total_members INTEGER,
  total_messages INTEGER,
  progress_percent INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(DISTINCT t.id)::INTEGER as total_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END)::INTEGER as completed_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'inprogress' THEN t.id END)::INTEGER as in_progress_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'todo' THEN t.id END)::INTEGER as todo_tasks,
    array_length(p.members, 1)::INTEGER as total_members,
    COUNT(DISTINCT m.id)::INTEGER as total_messages,
    p.progress as progress_percent
  FROM projects p
  LEFT JOIN tasks t ON t.project_id = p.id
  LEFT JOIN messages m ON m.project_id = p.id
  WHERE p.id = project_uuid
  GROUP BY p.id, p.members, p.progress;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Award points to user
CREATE OR REPLACE FUNCTION award_user_points(user_uuid UUID, points_to_add INTEGER)
RETURNS INTEGER AS $$
DECLARE
  new_points INTEGER;
BEGIN
  UPDATE users
  SET points = points + points_to_add
  WHERE id = user_uuid
  RETURNING points INTO new_points;
  
  RETURN new_points;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get user's projects with details
CREATE OR REPLACE FUNCTION get_user_projects(user_uuid UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  description TEXT,
  category TEXT,
  priority TEXT,
  status TEXT,
  progress INTEGER,
  owner_name TEXT,
  member_count INTEGER,
  task_count INTEGER,
  created_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.title,
    p.description,
    p.category,
    p.priority,
    p.status,
    p.progress,
    u.name as owner_name,
    array_length(p.members, 1)::INTEGER as member_count,
    COUNT(DISTINCT t.id)::INTEGER as task_count,
    p.created_at
  FROM projects p
  LEFT JOIN users u ON u.id = p.owner
  LEFT JOIN tasks t ON t.project_id = p.id
  WHERE user_uuid = ANY(p.members)
  GROUP BY p.id, u.name, p.members
  ORDER BY p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Search projects
CREATE OR REPLACE FUNCTION search_projects(search_term TEXT, user_uuid UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  description TEXT,
  category TEXT,
  owner_name TEXT,
  member_count INTEGER,
  created_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.title,
    p.description,
    p.category,
    u.name as owner_name,
    array_length(p.members, 1)::INTEGER as member_count,
    p.created_at
  FROM projects p
  LEFT JOIN users u ON u.id = p.owner
  WHERE (p.title ILIKE '%' || search_term || '%' 
         OR p.description ILIKE '%' || search_term || '%')
    AND (user_uuid = ANY(p.members) OR p.owner = user_uuid)
  ORDER BY p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Step 5: Enable Real-time

1. Go to **Database** → **Replication**
2. Enable replication for:
   - `projects`
   - `tasks`
   - `messages`
   - `notifications`

## Step 6: Test Connection

1. Start your dev server: `npm run dev`
2. Check browser console for any errors
3. Try creating a project - it should save to Supabase!

## Troubleshooting

- **"Invalid API key"**: Check your `.env` file has correct keys
- **"Table doesn't exist"**: Run the SQL script in SQL Editor
- **"RLS policy violation"**: Check RLS policies are set correctly
- **Real-time not working**: Enable replication in Database settings

## Next Steps

- Add authentication (email/password, OAuth)
- Customize RLS policies for security
- Add file storage for project attachments
- Set up database backups


