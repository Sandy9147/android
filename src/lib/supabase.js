import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Get these from your Supabase project settings: https://app.supabase.com
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
});

// SQL Query Helper - Execute raw SQL queries
export const sql = {
  async query(queryString, params = []) {
    const { data, error } = await supabase.rpc('execute_sql', {
      query_text: queryString,
      query_params: params
    });
    if (error) throw error;
    return data;
  },

  // Direct query execution (for simple queries)
  async execute(queryString) {
    // Note: Supabase doesn't support direct SQL execution from client
    // Use RPC functions or the query builder instead
    // This is a wrapper for future SQL function calls
    const { data, error } = await supabase
      .from('_sql')
      .select('*');
    if (error) {
      console.warn('Direct SQL execution not available. Use RPC functions or query builder.');
      throw error;
    }
    return data;
  }
};

// Helper functions for database operations
export const db = {
  // Users
  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('points', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getUserById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async updateUser(id, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async createUser(user) {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Projects
  async getProjects(userId = null) {
    let query = supabase.from('projects').select('*');
    
    if (userId) {
      query = query.or(`owner.eq.${userId},members.cs.{${userId}}`);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getProjectById(id) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async createProject(project) {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateProject(id, updates) {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteProject(id) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Tasks
  async getTasks(projectId = null) {
    let query = supabase.from('tasks').select('*');
    
    if (projectId) {
      query = query.eq('project_id', projectId);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createTask(task) {
    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateTask(id, updates) {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteTask(id) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Messages
  async getMessages(projectId) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async createMessage(message) {
    const { data, error } = await supabase
      .from('messages')
      .insert(message)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Notifications
  async getNotifications(userId) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  async createNotification(notification) {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateNotification(id, updates) {
    const { data, error } = await supabase
      .from('notifications')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async markAllNotificationsRead(userId) {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);
    if (error) throw error;
  },
};

// Real-time subscriptions
export const subscribeToProjects = (callback) => {
  return supabase
    .channel('projects_changes')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'projects' },
      callback
    )
    .subscribe();
};

export const subscribeToTasks = (projectId, callback) => {
  return supabase
    .channel(`tasks_changes_${projectId}`)
    .on('postgres_changes',
      { 
        event: '*', 
        schema: 'public', 
        table: 'tasks',
        filter: `project_id=eq.${projectId}`
      },
      callback
    )
    .subscribe();
};

export const subscribeToMessages = (projectId, callback) => {
  return supabase
    .channel(`messages_changes_${projectId}`)
    .on('postgres_changes',
      { 
        event: '*', 
        schema: 'public', 
        table: 'messages',
        filter: `project_id=eq.${projectId}`
      },
      callback
    )
    .subscribe();
};

export const subscribeToNotifications = (userId, callback) => {
  return supabase
    .channel(`notifications_changes_${userId}`)
    .on('postgres_changes',
      { 
        event: '*', 
        schema: 'public', 
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe();
};


