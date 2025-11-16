import { supabase } from './supabase';

/**
 * SQL Query Functions
 * Direct SQL queries using Supabase RPC functions
 */

// Get user statistics using SQL function
export const getUserStats = async (userId) => {
  const { data, error } = await supabase.rpc('get_user_stats', {
    user_uuid: userId
  });
  if (error) throw error;
  return data?.[0] || null;
};

// Get leaderboard using SQL function
export const getLeaderboard = async (limit = 10) => {
  const { data, error } = await supabase.rpc('get_leaderboard', {
    limit_count: limit
  });
  if (error) throw error;
  return data || [];
};

// Get project analytics using SQL function
export const getProjectAnalytics = async (projectId) => {
  const { data, error } = await supabase.rpc('get_project_analytics', {
    project_uuid: projectId
  });
  if (error) throw error;
  return data?.[0] || null;
};

// Award points using SQL function
export const awardPointsSQL = async (userId, points) => {
  const { data, error } = await supabase.rpc('award_user_points', {
    user_uuid: userId,
    points_to_add: points
  });
  if (error) throw error;
  return data;
};

// Get user's projects with details using SQL function
export const getUserProjectsSQL = async (userId) => {
  const { data, error } = await supabase.rpc('get_user_projects', {
    user_uuid: userId
  });
  if (error) throw error;
  return data || [];
};

// Search projects using SQL function
export const searchProjectsSQL = async (searchTerm, userId) => {
  const { data, error } = await supabase.rpc('search_projects', {
    search_term: searchTerm,
    user_uuid: userId
  });
  if (error) throw error;
  return data || [];
};

// Calculate project progress using SQL function
export const calculateProjectProgress = async (projectId) => {
  const { data, error } = await supabase.rpc('calculate_project_progress', {
    project_uuid: projectId
  });
  if (error) throw error;
  return data || 0;
};

// Custom SQL query examples (using Supabase query builder)
export const customQueries = {
  // Get projects with task counts
  async getProjectsWithTaskCounts(userId = null) {
    let query = supabase
      .from('projects')
      .select(`
        *,
        tasks(count)
      `);
    
    if (userId) {
      query = query.or(`owner.eq.${userId},members.cs.{${userId}}`);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  // Get tasks with assignee details
  async getTasksWithAssignees(projectId) {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        assigned_user:users!tasks_assigned_to_fkey(id, name, avatar, email),
        creator:users!tasks_created_by_fkey(id, name, avatar)
      `)
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get messages with user details
  async getMessagesWithUsers(projectId) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        user:users!messages_user_id_fkey(id, name, avatar, email)
      `)
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get projects by category with statistics
  async getProjectsByCategory(category, userId = null) {
    let query = supabase
      .from('projects')
      .select(`
        *,
        tasks(count),
        messages(count)
      `)
      .eq('category', category);
    
    if (userId) {
      query = query.or(`owner.eq.${userId},members.cs.{${userId}}`);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  // Get overdue tasks
  async getOverdueTasks(userId = null) {
    let query = supabase
      .from('tasks')
      .select(`
        *,
        project:projects(id, title),
        assigned_user:users!tasks_assigned_to_fkey(id, name, avatar)
      `)
      .lt('due_date', new Date().toISOString())
      .neq('status', 'done');
    
    if (userId) {
      query = query.eq('assigned_to', userId);
    }
    
    const { data, error } = await query.order('due_date', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  // Get recent activity
  async getRecentActivity(userId, limit = 20) {
    // This would combine tasks, messages, and notifications
    // For now, we'll get recent tasks and messages
    const [tasks, messages] = await Promise.all([
      supabase
        .from('tasks')
        .select('*, project:projects(id, title)')
        .or(`assigned_to.eq.${userId},created_by.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(limit),
      supabase
        .from('messages')
        .select('*, project:projects(id, title), user:users(id, name, avatar)')
        .eq('project_id', supabase
          .from('projects')
          .select('id')
          .or(`owner.eq.${userId},members.cs.{${userId}}`)
        )
        .order('created_at', { ascending: false })
        .limit(limit)
    ]);
    
    // Combine and sort by date
    const activities = [
      ...(tasks.data || []).map(t => ({ ...t, type: 'task', timestamp: t.created_at })),
      ...(messages.data || []).map(m => ({ ...m, type: 'message', timestamp: m.created_at }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
    
    return activities;
  }
};

// Raw SQL execution (requires database function)
// Note: Supabase doesn't allow direct SQL execution from client
// Use RPC functions or the query builder instead
export const executeRawSQL = async (sqlQuery, params = {}) => {
  // This would require a custom database function
  // For security reasons, Supabase doesn't allow direct SQL execution
  // Instead, create specific RPC functions for your needs
  console.warn('Direct SQL execution not supported. Use RPC functions or query builder.');
  throw new Error('Use RPC functions or query builder instead of raw SQL');
};

