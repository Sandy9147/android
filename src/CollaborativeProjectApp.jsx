import React, { useState, useEffect, useRef } from 'react';
import { Users, Plus, Search, Edit2, Trash2, UserPlus, FolderPlus, Home, Folder, GitMerge, LogOut, X, MessageSquare, Calendar, CheckSquare, Bell, Award, TrendingUp, BarChart3, Send, Clock, Activity } from 'lucide-react';
import { api } from './lib/api';

// Fallback to localStorage if Supabase is not configured
const fallbackStorage = () => {
  if (typeof window === 'undefined') {
    return {
      async get() {
        return null;
      },
      async set() {
        return undefined;
      }
    };
  }

  return {
    async get(key) {
      try {
        const value = window.localStorage.getItem(key);
        if (value === null || value === undefined) {
          return null;
        }
        return { value };
      } catch (error) {
        console.warn('Local storage get failed:', error);
        return null;
      }
    },
    async set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        console.warn('Local storage set failed:', error);
      }
    }
  };
};

const storage = fallbackStorage();

// Check if Express API is configured
const isAPIConfigured = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  return apiUrl && apiUrl !== '';
};

const CollaborativeProjectApp = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [showNotifications, setShowNotifications] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Development',
    deadline: '',
    priority: 'Medium'
  });
  const [taskForm, setTaskForm] = useState({
    title: '',
    assignedTo: null,
    dueDate: '',
    priority: 'Medium'
  });
  const [useAPI, setUseAPI] = useState(false);
  const [loading, setLoading] = useState(true);
  const [collaborationRequests, setCollaborationRequests] = useState([]);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCreateProfileModal, setShowCreateProfileModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedMemberToAdd, setSelectedMemberToAdd] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    avatar: '👤',
    role: 'Member',
    profilePicture: null
  });
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    avatar: '👤',
    role: 'Member',
    profilePicture: null
  });
  const [newUserPicturePreview, setNewUserPicturePreview] = useState(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    setLoading(true);
    const useAPIBackend = isAPIConfigured();
    setUseAPI(useAPIBackend);

    try {
      if (useAPIBackend) {
        // Load from Express API
        try {
          const [usersData, projectsData, tasksData] = await Promise.all([
            api.users.getAll(),
            api.projects.getAll(),
            api.tasks.getAll()
          ]);

          // Transform MongoDB data to match app format
          const transformedUsers = usersData.map(u => ({
            id: u._id || u.id,
            name: u.name,
            email: u.email,
            avatar: u.avatar,
            role: u.role,
            points: u.points || 0,
            profilePicture: u.profilePicture || null
          }));

          const transformedProjects = projectsData.map(p => ({
            id: p._id || p.id,
            title: p.title,
            description: p.description,
            category: p.category,
            priority: p.priority,
            deadline: p.deadline,
            owner: typeof p.owner === 'object' ? p.owner._id || p.owner.id : p.owner,
            members: (p.members || []).map(m => typeof m === 'object' ? m._id || m.id : m),
            type: p.type,
            status: p.status,
            progress: p.progress || 0,
            createdAt: p.createdAt || p.created_at
          }));

          const transformedTasks = tasksData.map(t => ({
            id: t._id || t.id,
            projectId: typeof t.projectId === 'object' ? t.projectId._id || t.projectId.id : t.projectId,
            title: t.title,
            assignedTo: typeof t.assignedTo === 'object' ? t.assignedTo._id || t.assignedTo.id : t.assignedTo,
            createdBy: typeof t.createdBy === 'object' ? t.createdBy._id || t.createdBy.id : t.createdBy,
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate || t.due_date,
            createdAt: t.createdAt || t.created_at
          }));

          setUsers(transformedUsers);
          setProjects(transformedProjects);
          setTasks(transformedTasks);
          setMessages([]);
          setNotifications([]);
        } catch (error) {
          console.error('API error:', error);
          // Don't automatically fall back - show error and keep trying API
          // Only fall back if API is truly unavailable
          if (error.message && error.message.includes('Failed to fetch')) {
            console.warn('API server appears to be down, using localStorage as fallback');
            setUseAPI(false);
            await loadFromLocalStorage();
          } else {
            // API is configured but error occurred - don't lose data
            console.error('API error but keeping API mode. Please check your backend connection.');
            // Still try to load from localStorage as backup, but don't clear it
            await loadFromLocalStorage();
          }
        }
      } else {
        // Fallback to localStorage
        await loadFromLocalStorage();
      }
    } catch (error) {
      console.error('Initialization error:', error);
      const defaultUsers = [
        { id: '1', name: 'Sandesh Sharma', email: 'sandesh@example.com', avatar: '👨‍💻', role: 'Developer', points: 250 },
        { id: '2', name: 'Lalit Varma', email: 'lalit@example.com', avatar: '👨‍💼', role: 'Manager', points: 180 },
        { id: '3', name: 'Anisha Mandol', email: 'anisha@example.com', avatar: '👩‍🎨', role: 'Designer', points: 320 },
        { id: '4', name: 'Visal G', email: 'visal@example.com', avatar: '👨‍🔬', role: 'Researcher', points: 200 },
        { id: '5', name: 'Rishi', email: 'rishi@example.com', avatar: '👩‍🚀', role: 'Innovator', points: 290 }
      ];
      setUsers(defaultUsers);
    } finally {
      setLoading(false);
    }
  };

  const loadFromLocalStorage = async () => {
    // Only use localStorage as a last resort - try to load existing data first
    try {
      const storedUsers = await storage.get('users');
      if (storedUsers && storedUsers.value) {
        const users = JSON.parse(storedUsers.value);
        setUsers(users);
      } else {
        // Only set default users if no data exists
        const defaultUsers = [
          { id: '1', name: 'Sandesh Sharma', email: 'sandesh@example.com', avatar: '👨‍💻', role: 'Developer', points: 250 },
          { id: '2', name: 'Lalit Varma', email: 'lalit@example.com', avatar: '👨‍💼', role: 'Manager', points: 180 },
          { id: '3', name: 'Anisha Mandol', email: 'anisha@example.com', avatar: '👩‍🎨', role: 'Designer', points: 320 },
          { id: '4', name: 'Visal G', email: 'visal@example.com', avatar: '👨‍🔬', role: 'Researcher', points: 200 },
          { id: '5', name: 'Rishi', email: 'rishi@example.com', avatar: '👩‍🚀', role: 'Innovator', points: 290 }
        ];
        await storage.set('users', JSON.stringify(defaultUsers));
        setUsers(defaultUsers);
      }

      const storedProjects = await storage.get('projects');
      if (storedProjects && storedProjects.value) {
        setProjects(JSON.parse(storedProjects.value));
      }

      const storedTasks = await storage.get('tasks');
      if (storedTasks && storedTasks.value) {
        setTasks(JSON.parse(storedTasks.value));
      }

      const storedMessages = await storage.get('messages');
      if (storedMessages && storedMessages.value) {
        setMessages(JSON.parse(storedMessages.value));
      }

      const storedNotifications = await storage.get('notifications');
      if (storedNotifications && storedNotifications.value) {
        setNotifications(JSON.parse(storedNotifications.value));
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      // Set defaults only if loading fails completely
      const defaultUsers = [
        { id: '1', name: 'Sandesh Sharma', email: 'sandesh@example.com', avatar: '👨‍💻', role: 'Developer', points: 250 },
        { id: '2', name: 'Lalit Varma', email: 'lalit@example.com', avatar: '👨‍💼', role: 'Manager', points: 180 },
        { id: '3', name: 'Anisha Mandol', email: 'anisha@example.com', avatar: '👩‍🎨', role: 'Designer', points: 320 },
        { id: '4', name: 'Visal G', email: 'visal@example.com', avatar: '👨‍🔬', role: 'Researcher', points: 200 },
        { id: '5', name: 'Rishi', email: 'rishi@example.com', avatar: '👩‍🚀', role: 'Innovator', points: 290 }
      ];
      setUsers(defaultUsers);
    }
  };

  // Load notifications when user logs in
  useEffect(() => {
    if (currentUser && useAPI) {
      const loadNotifications = async () => {
        try {
          const notificationsData = await api.notifications.getByUser(currentUser.id);
          const transformed = notificationsData.map(n => ({
            id: n._id || n.id,
            userId: typeof n.userId === 'object' ? n.userId._id || n.userId.id : n.userId,
            type: n.type,
            message: n.message,
            projectId: typeof n.projectId === 'object' ? n.projectId._id || n.projectId.id : n.projectId,
            read: n.read,
            timestamp: n.createdAt || n.created_at
          }));
          setNotifications(transformed);
        } catch (error) {
          console.error('Error loading notifications:', error);
        }
      };
      loadNotifications();
    }
  }, [currentUser, useAPI]);

  const saveData = async (key, data, setter) => {
    try {
      if (useAPI) {
        // When using API, data is saved via API calls before this function
        // Just update local state to reflect the changes
        setter(data);
        
        // Also save to localStorage as backup (but don't rely on it for loading)
        try {
          await storage.set(key, JSON.stringify(data));
        } catch (storageError) {
          console.warn('Could not save to localStorage backup:', storageError);
        }
      } else {
        // Fallback to localStorage
        await storage.set(key, JSON.stringify(data));
        setter(data);
      }
    } catch (error) {
      console.error('Error saving data:', error);
      // Still update state even if save fails
      setter(data);
    }
  };

  const addNotification = async (userId, type, message, projectId = null) => {
    const notification = {
      userId,
      type,
      message,
      projectId,
      read: false
    };

    if (useAPI) {
      try {
        const newNotification = await api.notifications.create(notification);
        setNotifications(prev => [...prev, {
          id: newNotification._id || newNotification.id,
          userId: newNotification.userId,
          type: newNotification.type,
          message: newNotification.message,
          projectId: newNotification.projectId,
          read: newNotification.read,
          timestamp: newNotification.createdAt || newNotification.created_at
        }]);
      } catch (error) {
        console.error('Error creating notification:', error);
        // Fallback to local state
        const localNotification = {
          id: Date.now() + Math.random(),
          userId,
          type,
          message,
          projectId,
          read: false,
          timestamp: new Date().toISOString()
        };
        setNotifications(prev => [...prev, localNotification]);
      }
    } else {
      const localNotification = {
        id: Date.now() + Math.random(),
        userId,
        type,
        message,
        projectId,
        read: false,
        timestamp: new Date().toISOString()
      };
      const updated = [...notifications, localNotification];
      saveData('notifications', updated, setNotifications);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setCurrentPage('home');
    // Initialize profile form with user data
    setProfileForm({
      name: user.name || '',
      email: user.email || '',
      avatar: user.avatar || '👤',
      role: user.role || 'Member',
      profilePicture: user.profilePicture || null
    });
    setProfilePicturePreview(user.profilePicture || null);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('home');
    setShowNotifications(false);
    setShowProfileModal(false);
  };

  // Open profile modal
  const openProfileModal = () => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        avatar: currentUser.avatar || '👤',
        role: currentUser.role || 'Member',
        profilePicture: currentUser.profilePicture || null
      });
      setProfilePicturePreview(currentUser.profilePicture || null);
      setShowProfileModal(true);
    }
  };

  // Handle profile picture upload
  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setProfileForm({ ...profileForm, profilePicture: base64String });
        setProfilePicturePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove profile picture
  const removeProfilePicture = () => {
    setProfileForm({ ...profileForm, profilePicture: null });
    setProfilePicturePreview(null);
  };

  // Handle new user profile picture upload
  const handleNewUserPictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setNewUserForm({ ...newUserForm, profilePicture: base64String });
        setNewUserPicturePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove new user profile picture
  const removeNewUserPicture = () => {
    setNewUserForm({ ...newUserForm, profilePicture: null });
    setNewUserPicturePreview(null);
  };

  // Create new user profile
  const createNewProfile = async () => {
    if (!newUserForm.name || !newUserForm.email) {
      alert('Please fill in name and email');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUserForm.email)) {
      alert('Please enter a valid email address');
      return;
    }

    try {
      if (useAPI) {
        // Check if email already exists
        const existingUsers = await api.users.getAll();
        const emailExists = existingUsers.some(u => 
          u.email.toLowerCase() === newUserForm.email.toLowerCase()
        );
        
        if (emailExists) {
          alert('This email is already registered. Please use a different email.');
          return;
        }

        // Create new user
        const newUser = await api.users.create({
          name: newUserForm.name,
          email: newUserForm.email,
          avatar: newUserForm.avatar,
          role: newUserForm.role,
          profilePicture: newUserForm.profilePicture,
          points: 0
        });

        // Transform to app format
        const transformedUser = {
          id: newUser._id || newUser.id,
          name: newUser.name,
          email: newUser.email,
          avatar: newUser.avatar,
          role: newUser.role,
          points: newUser.points || 0,
          profilePicture: newUser.profilePicture || null
        };

        // Add to users list
        setUsers(prev => [...prev, transformedUser]);
        
        // Auto-login the new user
        setCurrentUser(transformedUser);
        setCurrentPage('home');
        setShowCreateProfileModal(false);
        
        // Reset form
        setNewUserForm({
          name: '',
          email: '',
          avatar: '👤',
          role: 'Member',
          profilePicture: null
        });
        setNewUserPicturePreview(null);

        await addNotification(transformedUser.id, 'success', 'Welcome! Your profile has been created successfully!');
        alert('Profile created successfully! Welcome to ProjectFlow!');
      } else {
        // Fallback to localStorage
        const newUser = {
          id: Date.now().toString(),
          ...newUserForm,
          points: 0
        };
        const updatedUsers = [...users, newUser];
        saveData('users', updatedUsers, setUsers);
        setCurrentUser(newUser);
        setCurrentPage('home');
        setShowCreateProfileModal(false);
        setNewUserForm({
          name: '',
          email: '',
          avatar: '👤',
          role: 'Member',
          profilePicture: null
        });
        setNewUserPicturePreview(null);
        alert('Profile created successfully!');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      alert(error.message || 'Error creating profile. Please try again.');
    }
  };

  // Update profile
  const updateProfile = async () => {
    if (!currentUser || !profileForm.name || !profileForm.email) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      if (useAPI) {
        const updatedUser = await api.users.update(currentUser.id, {
          name: profileForm.name,
          email: profileForm.email,
          avatar: profileForm.avatar,
          role: profileForm.role,
          profilePicture: profileForm.profilePicture
        });

        // Update current user state
        setCurrentUser({
          ...currentUser,
          name: updatedUser.name,
          email: updatedUser.email,
          avatar: updatedUser.avatar,
          role: updatedUser.role,
          profilePicture: updatedUser.profilePicture
        });
        setProfilePicturePreview(updatedUser.profilePicture || null);

        // Update users list
        setUsers(prev => prev.map(u => 
          u.id === currentUser.id ? {
            ...u,
            name: updatedUser.name,
            email: updatedUser.email,
            avatar: updatedUser.avatar,
            role: updatedUser.role,
            profilePicture: updatedUser.profilePicture
          } : u
        ));

        // Reload users from API to ensure sync
        const usersData = await api.users.getAll();
        const transformedUsers = usersData.map(u => ({
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          avatar: u.avatar,
          role: u.role,
          points: u.points || 0,
          profilePicture: u.profilePicture || null
        }));
        setUsers(transformedUsers);

        setShowProfileModal(false);
        await addNotification(currentUser.id, 'success', 'Profile updated successfully!');
        alert('Profile updated successfully!');
      } else {
        // Fallback to localStorage
        const updatedUsers = users.map(u => 
          u.id === currentUser.id ? { ...u, ...profileForm } : u
        );
        saveData('users', updatedUsers, setUsers);
        setCurrentUser({ ...currentUser, ...profileForm });
        setShowProfileModal(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(error.message || 'Error updating profile. Please try again.');
    }
  };

  const openModal = async (type, project = null) => {
    setModalType(type);
    setEditingProject(project);
    setSelectedUsers([]);
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        category: project.category,
        deadline: project.deadline || '',
        priority: project.priority || 'Medium'
      });
      if (type === 'edit' && project.members) {
        setSelectedUsers(project.members.filter(id => id !== currentUser.id));
      }
      if (type === 'details') {
        setSelectedProject(project);
        // Load tasks and messages for this project
        try {
          if (useAPI) {
            const [projectTasks, projectMessages] = await Promise.all([
              api.tasks.getAll({ projectId: project.id }),
              api.messages.getByProject(project.id)
            ]);
            
            setTasks(prev => {
              const otherTasks = prev.filter(t => t.projectId !== project.id);
              const transformedTasks = projectTasks.map(t => ({
                id: t._id || t.id,
                projectId: typeof t.projectId === 'object' ? t.projectId._id || t.projectId.id : t.projectId,
                title: t.title,
                assignedTo: typeof t.assignedTo === 'object' ? t.assignedTo._id || t.assignedTo.id : t.assignedTo,
                createdBy: typeof t.createdBy === 'object' ? t.createdBy._id || t.createdBy.id : t.createdBy,
                status: t.status,
                priority: t.priority,
                dueDate: t.dueDate || t.due_date,
                createdAt: t.createdAt || t.created_at
              }));
              return [...otherTasks, ...transformedTasks];
            });
            
            const transformedMessages = projectMessages.map(m => ({
              id: m._id || m.id,
              projectId: typeof m.projectId === 'object' ? m.projectId._id || m.projectId.id : m.projectId,
              userId: typeof m.userId === 'object' ? m.userId._id || m.userId.id : m.userId,
              text: m.text,
              timestamp: m.createdAt || m.created_at
            }));
            setMessages(prev => {
              const otherMessages = prev.filter(m => m.projectId !== project.id);
              return [...otherMessages, ...transformedMessages];
            });
          }
        } catch (error) {
          console.error('Error loading project details:', error);
        }
      }
    } else {
      setFormData({ title: '', description: '', category: 'Development', deadline: '', priority: 'Medium' });
      setTaskForm({ title: '', assignedTo: null, dueDate: '', priority: 'Medium' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProject(null);
    setSelectedProject(null);
    setSelectedUsers([]);
    setFormData({ title: '', description: '', category: 'Development', deadline: '', priority: 'Medium' });
    setTaskForm({ title: '', assignedTo: null, dueDate: '', priority: 'Medium' });
    setNewMessage('');
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description) return;
    
    try {
      if (modalType === 'add') {
        const projectData = {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          priority: formData.priority,
          deadline: formData.deadline || null,
          owner: currentUser.id,
          members: [currentUser.id],
          type: 'personal',
          status: 'Active',
          progress: 0
        };

        if (useAPI) {
          const newProject = await api.projects.create(projectData);
          setProjects(prev => [...prev, {
            id: newProject._id || newProject.id,
            title: newProject.title,
            description: newProject.description,
            category: newProject.category,
            priority: newProject.priority,
            deadline: newProject.deadline,
            owner: typeof newProject.owner === 'object' ? newProject.owner._id || newProject.owner.id : newProject.owner,
            members: (newProject.members || []).map(m => typeof m === 'object' ? m._id || m.id : m),
            type: newProject.type,
            status: newProject.status,
            progress: newProject.progress || 0,
            createdAt: newProject.createdAt || newProject.created_at
          }]);
          // Points are awarded by backend (10 points)
          // Reload users to get updated points
          const usersData = await api.users.getAll();
          const transformedUsers = usersData.map(u => ({
            id: u._id || u.id,
            name: u.name,
            email: u.email,
            avatar: u.avatar,
            role: u.role,
            points: u.points || 0,
            profilePicture: u.profilePicture || null
          }));
          setUsers(transformedUsers);
        } else {
          const newProject = {
            id: Date.now().toString(),
            ...projectData,
            createdAt: new Date().toISOString()
          };
          const updated = [...projects, newProject];
          saveData('projects', updated, setProjects);
          addNotification(currentUser.id, 'success', 'Project created successfully');
          awardPoints(currentUser.id, 10);
        }
      } else if (modalType === 'edit') {
        const updateData = {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          priority: formData.priority,
          deadline: formData.deadline || null,
          members: [currentUser.id, ...selectedUsers]
        };

        if (useAPI) {
          const updatedProject = await api.projects.update(editingProject.id, updateData);
          setProjects(prev => prev.map(p => 
            p.id === editingProject.id ? {
              ...p,
              ...updateData,
              owner: typeof updatedProject.owner === 'object' ? updatedProject.owner._id || updatedProject.owner.id : updatedProject.owner,
              members: (updatedProject.members || []).map(m => typeof m === 'object' ? m._id || m.id : m)
            } : p
          ));
        } else {
          const updatedProjects = projects.map(p => 
            p.id === editingProject.id 
              ? { ...p, ...updateData }
              : p
          );
          saveData('projects', updatedProjects, setProjects);
        }
      } else if (modalType === 'collab') {
        const projectData = {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          priority: formData.priority,
          deadline: formData.deadline || null,
          owner: currentUser.id,
          members: [currentUser.id, ...selectedUsers],
          type: 'collaborative',
          status: 'Active',
          progress: 0
        };

        if (useAPI) {
          const newProject = await api.projects.create(projectData);
          setProjects(prev => [...prev, {
            id: newProject._id || newProject.id,
            title: newProject.title,
            description: newProject.description,
            category: newProject.category,
            priority: newProject.priority,
            deadline: newProject.deadline,
            owner: typeof newProject.owner === 'object' ? newProject.owner._id || newProject.owner.id : newProject.owner,
            members: (newProject.members || []).map(m => typeof m === 'object' ? m._id || m.id : m),
            type: newProject.type,
            status: newProject.status,
            progress: newProject.progress || 0,
            createdAt: newProject.createdAt || newProject.created_at
          }]);
          for (const userId of selectedUsers) {
            await addNotification(userId, 'collab', 'You were added to a new project', newProject._id || newProject.id);
          }
          await awardPoints(currentUser.id, 20);
        } else {
          const newProject = {
            id: Date.now().toString(),
            ...projectData,
            createdAt: new Date().toISOString()
          };
          const updated = [...projects, newProject];
          saveData('projects', updated, setProjects);
          selectedUsers.forEach(userId => {
            addNotification(userId, 'collab', 'You were added to a new project', newProject.id);
          });
          awardPoints(currentUser.id, 20);
        }
      }
      
      closeModal();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project. Please try again.');
    }
  };

  const handleDelete = async (projectId) => {
    if (window.confirm('Delete this project?')) {
      try {
        if (useAPI) {
          await api.projects.delete(projectId);
          setProjects(prev => prev.filter(p => p.id !== projectId));
          setTasks(prev => prev.filter(t => t.projectId !== projectId));
          setMessages(prev => prev.filter(m => m.projectId !== projectId));
        } else {
          const updatedProjects = projects.filter(p => p.id !== projectId);
          saveData('projects', updatedProjects, setProjects);
          const updatedTasks = tasks.filter(t => t.projectId !== projectId);
          saveData('tasks', updatedTasks, setTasks);
          const updatedMessages = messages.filter(m => m.projectId !== projectId);
          saveData('messages', updatedMessages, setMessages);
        }
      } catch (error) {
        console.error('Error deleting project:', error);
        alert('Error deleting project. Please try again.');
      }
    }
  };

  // Send collaboration request
  const sendCollaborationRequest = async (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || project.members.includes(currentUser.id)) return;

    try {
      if (useAPI) {
        await api.collaborationRequests.create({
          projectId: projectId,
          requesterId: currentUser.id,
          message: `${currentUser.name} wants to collaborate on this project`
        });
        await addNotification(currentUser.id, 'info', 'Collaboration request sent!', projectId);
        alert('Collaboration request sent! The project owner will be notified.');
      } else {
        alert('Collaboration requests require API connection.');
      }
    } catch (error) {
      console.error('Error sending collaboration request:', error);
      alert(error.message || 'Error sending collaboration request. Please try again.');
    }
  };

  // Helper function to normalize IDs for comparison
  const normalizeId = (id) => {
    if (!id) return null;
    if (typeof id === 'string') return id;
    if (typeof id === 'object') {
      return id._id || id.id || String(id);
    }
    return String(id);
  };

  // Load collaboration requests
  const loadCollaborationRequests = async () => {
    if (!useAPI || !currentUser) return;
    try {
      const currentUserId = normalizeId(currentUser.id);
      
      // Load requests where user is owner, member, or requester
      const requests = await api.collaborationRequests.getAll({ 
        userId: currentUserId,
        status: 'pending'
      });
      
      console.log('Loaded collaboration requests:', requests);
      console.log('Current user ID:', currentUserId);
      
      // Filter to show only pending requests where user can act on them
      const relevantRequests = requests.filter(req => {
        // Normalize all IDs for comparison
        const ownerId = normalizeId(req.ownerId?._id || req.ownerId?.id || req.ownerId);
        const requesterId = normalizeId(req.requesterId?._id || req.requesterId?.id || req.requesterId);
        const project = req.projectId;
        
        const isOwner = ownerId === currentUserId;
        const isRequester = requesterId === currentUserId;
        
        // Check if user is a member of the project
        const isMember = project?.members?.some(m => {
          const memberId = normalizeId(m);
          return memberId === currentUserId;
        }) || false;
        
        // Also check if project owner matches current user
        const projectOwnerId = normalizeId(project?.owner?._id || project?.owner?.id || project?.owner);
        const isProjectOwner = projectOwnerId === currentUserId;
        
        // Show if user is owner, member (can accept), or requester (can see status)
        const shouldShow = (isOwner || isProjectOwner || isMember || isRequester) && req.status === 'pending';
        
        if (shouldShow) {
          console.log('Including request:', {
            requestId: req._id || req.id,
            isOwner,
            isProjectOwner,
            isMember,
            isRequester,
            ownerId,
            requesterId,
            projectOwnerId,
            currentUserId
          });
        }
        
        return shouldShow;
      });
      
      console.log('Relevant requests:', relevantRequests);
      setCollaborationRequests(relevantRequests);
    } catch (error) {
      console.error('Error loading collaboration requests:', error);
      setCollaborationRequests([]);
    }
  };

  // Accept collaboration request
  const acceptCollaborationRequest = async (requestId) => {
    try {
      if (useAPI && currentUser) {
        const currentUserId = normalizeId(currentUser.id);
        console.log('Accepting request:', requestId, 'by user:', currentUserId);
        await api.collaborationRequests.accept(requestId, currentUserId);
        await loadCollaborationRequests();
        await initializeApp(); // Reload projects and users
        // Reload notifications to show new ones
        if (currentUser) {
          const notificationsData = await api.notifications.getByUser(currentUserId);
          const transformed = notificationsData.map(n => ({
            id: n._id || n.id,
            userId: typeof n.userId === 'object' ? n.userId._id || n.userId.id : n.userId,
            type: n.type,
            message: n.message,
            projectId: typeof n.projectId === 'object' ? n.projectId._id || n.projectId.id : n.projectId,
            read: n.read,
            timestamp: n.createdAt || n.created_at
          }));
          setNotifications(transformed);
        }
        alert('Collaboration request accepted! Points awarded.');
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      alert(error.message || 'Error accepting request. Please try again.');
    }
  };

  // Reject collaboration request
  const rejectCollaborationRequest = async (requestId) => {
    try {
      if (useAPI) {
        console.log('Rejecting request:', requestId);
        await api.collaborationRequests.reject(requestId);
        await loadCollaborationRequests();
        alert('Collaboration request rejected.');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert(error.message || 'Error rejecting request. Please try again.');
    }
  };

  // Load requests when user logs in
  useEffect(() => {
    if (currentUser && useAPI) {
      loadCollaborationRequests();
    }
  }, [currentUser, useAPI]);

  // Add member to project
  const addMemberToProject = async () => {
    if (!selectedMemberToAdd || !selectedProject) return;
    
    try {
      if (useAPI) {
        const currentUserId = normalizeId(currentUser.id);
        const memberId = normalizeId(selectedMemberToAdd);
        const projectId = normalizeId(selectedProject.id);
        
        const updatedProject = await api.projects.addMember(projectId, memberId);
        
        // Update the project in state
        setProjects(prev => prev.map(p => {
          const pId = normalizeId(p.id);
          if (pId === projectId) {
            return {
              ...p,
              members: (updatedProject.members || []).map(m => 
                typeof m === 'object' ? normalizeId(m._id || m.id) : normalizeId(m)
              )
            };
          }
          return p;
        }));
        
        // Update selectedProject
        setSelectedProject(prev => ({
          ...prev,
          members: (updatedProject.members || []).map(m => 
            typeof m === 'object' ? normalizeId(m._id || m.id) : normalizeId(m)
          )
        }));
        
        // Reload notifications
        const notificationsData = await api.notifications.getByUser(currentUserId);
        const transformed = notificationsData.map(n => ({
          id: n._id || n.id,
          userId: typeof n.userId === 'object' ? n.userId._id || n.userId.id : n.userId,
          type: n.type,
          message: n.message,
          projectId: typeof n.projectId === 'object' ? n.projectId._id || n.projectId.id : n.projectId,
          read: n.read,
          timestamp: n.createdAt || n.created_at
        }));
        setNotifications(transformed);
        
        setShowAddMemberModal(false);
        setSelectedMemberToAdd(null);
        alert('Member added successfully!');
      }
    } catch (error) {
      console.error('Error adding member:', error);
      alert(error.message || 'Error adding member. Please try again.');
    }
  };

  const addTask = async () => {
    if (!taskForm.title || !selectedProject) return;
    
    try {
      const taskData = {
        projectId: selectedProject.id,
        title: taskForm.title,
        assignedTo: taskForm.assignedTo || currentUser.id,
        createdBy: currentUser.id,
        status: 'todo',
        priority: taskForm.priority,
        dueDate: taskForm.dueDate || null
      };

      if (useAPI) {
        const newTask = await api.tasks.create(taskData);
        setTasks(prev => [...prev, {
          id: newTask._id || newTask.id,
          projectId: typeof newTask.projectId === 'object' ? newTask.projectId._id || newTask.projectId.id : newTask.projectId,
          title: newTask.title,
          assignedTo: typeof newTask.assignedTo === 'object' ? newTask.assignedTo._id || newTask.assignedTo.id : newTask.assignedTo,
          createdBy: typeof newTask.createdBy === 'object' ? newTask.createdBy._id || newTask.createdBy.id : newTask.createdBy,
          status: newTask.status,
          priority: newTask.priority,
          dueDate: newTask.dueDate || newTask.due_date,
          createdAt: newTask.createdAt || newTask.created_at
        }]);
        
        if (taskForm.assignedTo && taskForm.assignedTo !== currentUser.id) {
          await addNotification(taskForm.assignedTo, 'task', 'New task assigned to you', selectedProject.id);
        }
        await awardPoints(currentUser.id, 3);
      } else {
        const newTask = {
          id: Date.now().toString(),
          projectId: selectedProject.id,
          title: taskForm.title,
          assignedTo: taskForm.assignedTo || currentUser.id,
          createdBy: currentUser.id,
          status: 'todo',
          priority: taskForm.priority,
          dueDate: taskForm.dueDate,
          createdAt: new Date().toISOString()
        };
        const updated = [...tasks, newTask];
        saveData('tasks', updated, setTasks);
        
        if (taskForm.assignedTo && taskForm.assignedTo !== currentUser.id) {
          addNotification(taskForm.assignedTo, 'task', 'New task assigned to you', selectedProject.id);
        }
        awardPoints(currentUser.id, 3);
      }
      
      setTaskForm({ title: '', assignedTo: null, dueDate: '', priority: 'Medium' });
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Error adding task. Please try again.');
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    
    try {
      if (useAPI) {
        await api.tasks.update(taskId, { status: newStatus });
        setTasks(prev => prev.map(t => 
          t.id === taskId ? { ...t, status: newStatus } : t
        ));
      } else {
        const updatedTasks = tasks.map(t => 
          t.id === taskId ? { ...t, status: newStatus } : t
        );
        saveData('tasks', updatedTasks, setTasks);
      }
      
      if (newStatus === 'done') {
        await awardPoints(task.assignedTo, 15);
        const projectTasks = tasks.filter(t => t.projectId === task.projectId);
        const completedTasks = projectTasks.filter(t => t.status === 'done').length + 1;
        const progress = Math.round((completedTasks / projectTasks.length) * 100);
        
        if (useAPI) {
          await api.projects.update(task.projectId, { progress });
          setProjects(prev => prev.map(p =>
            p.id === task.projectId ? { ...p, progress } : p
          ));
        } else {
          const updatedProjects = projects.map(p =>
            p.id === task.projectId ? { ...p, progress } : p
          );
          saveData('projects', updatedProjects, setProjects);
        }
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      if (useAPI) {
        await api.tasks.delete(taskId);
        setTasks(prev => prev.filter(t => t.id !== taskId));
      } else {
        const updatedTasks = tasks.filter(t => t.id !== taskId);
        saveData('tasks', updatedTasks, setTasks);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedProject) return;
    
    try {
      const messageData = {
        projectId: selectedProject.id,
        userId: currentUser.id,
        text: newMessage.trim()
      };

      if (useAPI) {
        const newMessageData = await api.messages.create(messageData);
        setMessages(prev => [...prev, {
          id: newMessageData._id || newMessageData.id,
          projectId: typeof newMessageData.projectId === 'object' ? newMessageData.projectId._id || newMessageData.projectId.id : newMessageData.projectId,
          userId: typeof newMessageData.userId === 'object' ? newMessageData.userId._id || newMessageData.userId.id : newMessageData.userId,
          text: newMessageData.text,
          timestamp: newMessageData.createdAt || newMessageData.created_at
        }]);
        
        for (const memberId of selectedProject.members) {
          if (memberId !== currentUser.id) {
            await addNotification(memberId, 'message', 'New message in project', selectedProject.id);
          }
        }
      } else {
        const message = {
          id: Date.now().toString(),
          projectId: selectedProject.id,
          userId: currentUser.id,
          text: newMessage.trim(),
          timestamp: new Date().toISOString()
        };
        const updated = [...messages, message];
        saveData('messages', updated, setMessages);
        
        selectedProject.members.forEach(memberId => {
          if (memberId !== currentUser.id) {
            addNotification(memberId, 'message', 'New message in project', selectedProject.id);
          }
        });
      }
      
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message. Please try again.');
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      if (useAPI) {
        await api.notifications.markRead(notificationId);
        setNotifications(prev => prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        ));
      } else {
        const updated = notifications.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        );
        saveData('notifications', updated, setNotifications);
      }
    } catch (error) {
      console.error('Error marking notification read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      if (useAPI) {
        await api.notifications.markAllRead(currentUser.id);
        setNotifications(prev => prev.map(n =>
          n.userId === currentUser.id ? { ...n, read: true } : n
        ));
      } else {
        const updated = notifications.map(n =>
          n.userId === currentUser.id ? { ...n, read: true } : n
        );
        saveData('notifications', updated, setNotifications);
      }
    } catch (error) {
      console.error('Error marking all read:', error);
    }
  };

  const awardPoints = async (userId, points) => {
    try {
      const user = users.find(u => u.id === userId);
      const newPoints = (user?.points || 0) + points;

      if (useAPI) {
        await api.users.awardPoints(userId, points);
        setUsers(prev => prev.map(u =>
          u.id === userId ? { ...u, points: newPoints } : u
        ));
        // Update current user if it's them
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(prev => ({ ...prev, points: newPoints }));
        }
      } else {
        const updatedUsers = users.map(u =>
          u.id === userId ? { ...u, points: newPoints } : u
        );
        saveData('users', updatedUsers, setUsers);
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(prev => ({ ...prev, points: newPoints }));
        }
      }
    } catch (error) {
      console.error('Error awarding points:', error);
    }
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const getFilteredProjects = () => {
    let filtered = projects;

    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(p => p.category === filterCategory);
    }

    if (currentPage === 'myProjects') {
      filtered = filtered.filter(p => p.owner === currentUser.id && p.type === 'personal');
    } else if (currentPage === 'collaborations') {
      filtered = filtered.filter(p => 
        p.type === 'collaborative' && p.members.includes(currentUser.id)
      );
    }

    return filtered;
  };

  const getUserById = (userId) => {
    if (!userId) return null;
    return users.find(u => u.id === userId || u._id === userId);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Development': 'bg-blue-100 text-blue-700',
      'Design': 'bg-purple-100 text-purple-700',
      'Marketing': 'bg-green-100 text-green-700',
      'Research': 'bg-yellow-100 text-yellow-700',
      'Education': 'bg-pink-100 text-pink-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'High': 'bg-red-100 text-red-700',
      'Medium': 'bg-yellow-100 text-yellow-700',
      'Low': 'bg-green-100 text-green-700'
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const getProjectStats = () => {
    if (!currentUser) return { totalProjects: 0, activeProjects: 0, completedTasks: 0, pendingTasks: 0 };
    const userProjects = projects.filter(p => p.members.includes(currentUser.id));
    const completedTasks = tasks.filter(t => 
      t.assignedTo === currentUser.id && t.status === 'done'
    ).length;
    const pendingTasks = tasks.filter(t => 
      t.assignedTo === currentUser.id && t.status !== 'done'
    ).length;
    
    return {
      totalProjects: userProjects.length,
      activeProjects: userProjects.filter(p => p.status === 'Active').length,
      completedTasks,
      pendingTasks
    };
  };

  const unreadCount = currentUser ? notifications.filter(n => n.userId === currentUser.id && !n.read).length : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-float">✨</div>
          <h2 className="text-2xl font-bold text-white mb-2">Loading ProjectFlow...</h2>
          <p className="text-white/70">Connecting to database</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{animationDelay: '2s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{animationDelay: '4s'}}></div>
        </div>

        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <div className="inline-block mb-6">
              <div className="text-7xl mb-4 animate-float">✨</div>
            </div>
            <h1 className="text-6xl md:text-7xl font-extrabold mb-6">
              <span className="gradient-text">ProjectFlow</span>
            </h1>
            <p className="text-2xl md:text-3xl text-white/90 mb-4 font-light">
              Where Ideas Become Reality
            </p>
            <p className="text-lg text-white/70 max-w-2xl mx-auto mb-8">
              Modern collaborative project management platform designed for teams who want to execute with excellence
            </p>
            <div className="flex items-center justify-center gap-6 mt-8 text-white/80 flex-wrap">
              <span className="flex items-center gap-2 px-4 py-2 glass-effect rounded-full backdrop-blur-sm">
                <CheckSquare size={18} className="text-indigo-400" />
                <span className="text-sm font-medium">Smart Tasks</span>
              </span>
              <span className="flex items-center gap-2 px-4 py-2 glass-effect rounded-full backdrop-blur-sm">
                <MessageSquare size={18} className="text-purple-400" />
                <span className="text-sm font-medium">Real-time Chat</span>
              </span>
              <span className="flex items-center gap-2 px-4 py-2 glass-effect rounded-full backdrop-blur-sm">
                <Award size={18} className="text-pink-400" />
                <span className="text-sm font-medium">Gamification</span>
              </span>
              <span className="flex items-center gap-2 px-4 py-2 glass-effect rounded-full backdrop-blur-sm">
                <TrendingUp size={18} className="text-blue-400" />
                <span className="text-sm font-medium">Analytics</span>
              </span>
            </div>
          </div>
          
          <div className="max-w-6xl mx-auto">
            <div className="glass-effect rounded-3xl shadow-2xl p-8 md:p-12 backdrop-blur-xl">
              <h2 className="text-3xl font-bold text-white mb-2 text-center">
                Choose Your Profile
              </h2>
              <p className="text-center text-white/60 mb-8">Select a team member or create a new profile</p>
              
              {/* Create New Profile Button */}
              <div className="mb-8 flex justify-center">
                <button
                  onClick={() => setShowCreateProfileModal(true)}
                  className="group px-8 py-4 glass-effect rounded-2xl hover:scale-105 transition-all duration-300 card-hover border-2 border-white/30 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 hover:from-indigo-500/30 hover:to-purple-500/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-4xl transform group-hover:scale-110 transition-transform duration-300">✨</div>
                    <div className="text-left">
                      <h3 className="font-bold text-xl text-white mb-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-400 group-hover:to-pink-400 transition-all">
                        Create New Profile
                      </h3>
                      <p className="text-sm text-white/70">Join our team!</p>
                    </div>
                    <UserPlus size={24} className="text-white/80" />
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user, index) => (
                  <button
                    key={user.id}
                    onClick={() => handleLogin(user)}
                    className="group relative p-6 glass-effect rounded-2xl hover:scale-105 transition-all duration-300 card-hover border border-white/10 animate-slide-up"
                    style={{animationDelay: `${index * 0.1}s`}}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-indigo-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 rounded-2xl transition-all duration-300"></div>
                    <div className="relative z-10">
                      {user.profilePicture ? (
                        <div className="mb-4 flex justify-center">
                          <img 
                            src={user.profilePicture} 
                            alt={user.name}
                            className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-xl transform group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">{user.avatar}</div>
                      )}
                      <h3 className="font-bold text-xl text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-400 group-hover:to-pink-400 transition-all">
                        {user.name}
                      </h3>
                      <p className="text-sm text-white/70 mb-4">{user.role}</p>
                      <div className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-lg border border-amber-500/30">
                        <Award size={16} className="text-amber-400" />
                        <span className="text-sm font-bold text-amber-300">{user.points} points</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Create New Profile Modal */}
        {showCreateProfileModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full glass-effect animate-slide-up max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex items-center justify-between sticky top-0 z-10">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={24} />
                  Create New Profile
                </h2>
                <button
                  onClick={() => {
                    setShowCreateProfileModal(false);
                    setNewUserForm({
                      name: '',
                      email: '',
                      avatar: '👤',
                      role: 'Member',
                      profilePicture: null
                    });
                    setNewUserPicturePreview(null);
                  }}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {/* Profile Picture Upload */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border-2 border-indigo-200">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Users size={18} className="text-indigo-600" />
                      Profile Picture (Optional)
                    </label>
                    <div className="text-center mb-4">
                      <div className="inline-block relative">
                        {newUserPicturePreview ? (
                          <div className="relative">
                            <img 
                              src={newUserPicturePreview} 
                              alt="Profile" 
                              className="w-32 h-32 rounded-full object-cover border-4 border-indigo-300 shadow-lg"
                            />
                            <button
                              onClick={removeNewUserPicture}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                              title="Remove picture"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="w-32 h-32 rounded-full bg-white border-4 border-indigo-300 shadow-lg flex items-center justify-center">
                            <span className="text-6xl">{newUserForm.avatar}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-2">
                        {newUserPicturePreview ? 'Profile Picture' : 'Avatar Emoji'}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleNewUserPictureChange}
                          className="hidden"
                        />
                        <span className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:scale-105 inline-block">
                          {newUserPicturePreview ? 'Change Picture' : 'Upload Picture'}
                        </span>
                      </label>
                      {newUserPicturePreview && (
                        <button
                          onClick={removeNewUserPicture}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          Remove Picture
                        </button>
                      )}
                      <p className="text-xs text-gray-500">Max size: 2MB (JPG, PNG, GIF)</p>
                    </div>
                  </div>

                  {/* Avatar Selection */}
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-200">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Users size={18} className="text-blue-600" />
                      Choose Avatar Emoji
                    </label>
                    <div className="text-center mb-4">
                      <div className="inline-block p-4 bg-white rounded-full shadow-lg border-4 border-blue-300">
                        <span className="text-6xl">{newUserForm.avatar}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-2">Emoji Avatar</p>
                    </div>
                    <div className="flex gap-2 flex-wrap justify-center">
                      {['👤', '👨‍💻', '👩‍💻', '👨‍💼', '👩‍💼', '👨‍🎨', '👩‍🎨', '👨‍🔬', '👩‍🔬', '👨‍🚀', '👩‍🚀', '🎯', '⭐', '🔥', '💎'].map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => setNewUserForm({ ...newUserForm, avatar: emoji })}
                          className={`text-3xl p-3 rounded-xl transition-all border-2 ${
                            newUserForm.avatar === emoji
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 scale-110 shadow-lg border-blue-600'
                              : 'bg-white hover:bg-blue-50 hover:scale-105 border-gray-200 hover:border-blue-300'
                          }`}
                          title={`Select ${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newUserForm.name}
                      onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                      placeholder="Enter your full name"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                      placeholder="Enter your email"
                    />
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      value={newUserForm.role}
                      onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                    >
                      <option value="Member">Member</option>
                      <option value="Developer">Developer</option>
                      <option value="Designer">Designer</option>
                      <option value="Manager">Manager</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Innovator">Innovator</option>
                      <option value="Lead">Lead</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={createNewProfile}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:scale-105"
                    >
                      Create Profile
                    </button>
                    <button
                      onClick={() => {
                        setShowCreateProfileModal(false);
                        setNewUserForm({
                          name: '',
                          email: '',
                          avatar: '👤',
                          role: 'Member',
                          profilePicture: null
                        });
                        setNewUserPicturePreview(null);
                      }}
                      className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const stats = getProjectStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="glass-effect shadow-lg border-b border-white/20 sticky top-0 z-40 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {currentUser.profilePicture ? (
                <img 
                  src={currentUser.profilePicture} 
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-indigo-300 shadow-lg transform hover:scale-110 transition-transform duration-300"
                />
              ) : (
                <div className="text-4xl transform hover:scale-110 transition-transform duration-300">{currentUser.avatar}</div>
              )}
              <div>
                <h2 className="font-bold text-lg text-gray-800">{currentUser.name}</h2>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-600 font-medium">{currentUser.role}</span>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-amber-100 to-yellow-100 rounded-full border border-amber-200">
                    <Award size={12} className="text-amber-600" />
                    <span className="font-bold text-amber-700">{currentUser.points} pts</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {collaborationRequests.length > 0 && (
                <button
                  onClick={() => setShowRequestsModal(!showRequestsModal)}
                  className="relative p-3 text-gray-700 hover:bg-white/50 rounded-xl transition-all duration-300 hover:scale-110"
                  title="Collaboration Requests"
                >
                  <UserPlus size={20} />
                  <span className="absolute top-1 right-1 w-5 h-5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg animate-pulse">
                    {collaborationRequests.length}
                  </span>
                </button>
              )}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-3 text-gray-700 hover:bg-white/50 rounded-xl transition-all duration-300 hover:scale-110"
                title="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
              {/* Profile Avatar Button */}
              <button
                onClick={openProfileModal}
                className="relative flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 hover:from-indigo-500/20 hover:to-purple-500/20 rounded-xl transition-all duration-300 hover:scale-105 border border-indigo-200/50 group"
                title="Edit Profile"
              >
                {currentUser?.profilePicture ? (
                  <img 
                    src={currentUser.profilePicture} 
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-indigo-300 group-hover:scale-110 transition-transform"
                  />
                ) : (
                  <span className="text-2xl group-hover:scale-110 transition-transform">{currentUser?.avatar || '👤'}</span>
                )}
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-semibold text-gray-700">{currentUser?.name || 'Profile'}</span>
                  <span className="text-xs text-gray-500">{currentUser?.role || 'Member'}</span>
                </div>
                <Users size={16} className="text-indigo-600 group-hover:text-indigo-700" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-white/50 rounded-xl transition-all duration-300 font-medium hover:scale-105"
              >
                <LogOut size={18} />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {showNotifications && (
          <div className="absolute right-4 top-20 w-96 glass-effect rounded-2xl shadow-2xl border border-white/20 max-h-96 overflow-y-auto z-50 backdrop-blur-xl animate-slide-up">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
              <h3 className="font-bold text-gray-800">Notifications</h3>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full hover:scale-105 transition-transform">
                  Mark all read
                </button>
              )}
            </div>
            <div className="divide-y divide-white/10">
              {notifications
                .filter(n => n.userId === currentUser.id)
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 10)
                .map(n => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={'p-4 hover:bg-white/30 cursor-pointer transition-all duration-200 ' + (!n.read ? 'bg-gradient-to-r from-indigo-50/50 to-purple-50/50 border-l-4 border-indigo-500' : '')}
                  >
                    <p className="text-sm font-medium text-gray-800">{n.message}</p>
                    <span className="text-xs text-gray-500 mt-1 block">
                      {new Date(n.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              {notifications.filter(n => n.userId === currentUser.id).length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  <Bell size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-gray-600">No notifications</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Collaboration Requests Modal */}
        {showRequestsModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden glass-effect animate-slide-up">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={24} />
                  Collaboration Requests
                </h2>
                <button
                  onClick={() => setShowRequestsModal(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {collaborationRequests.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <UserPlus size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No pending collaboration requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {collaborationRequests.map((request) => {
                      const currentUserId = normalizeId(currentUser.id);
                      const ownerId = normalizeId(request.ownerId?._id || request.ownerId?.id || request.ownerId);
                      const project = request.projectId;
                      const projectOwnerId = normalizeId(project?.owner?._id || project?.owner?.id || project?.owner);
                      
                      const isOwner = ownerId === currentUserId;
                      const isProjectOwner = projectOwnerId === currentUserId;
                      
                      const isMember = project?.members?.some(m => {
                        const memberId = normalizeId(m);
                        return memberId === currentUserId;
                      }) || false;
                      
                      const canAccept = (isOwner || isProjectOwner || isMember) && request.status === 'pending';
                      const requester = request.requesterId;
                      const requesterId = normalizeId(requester?._id || requester?.id || requester);
                      const isRequester = requesterId === currentUserId;
                      
                      return (
                        <div key={request._id || request.id} className="glass-effect p-4 rounded-xl border border-white/20">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl">{requester?.avatar || '👤'}</span>
                                <div>
                                  <h3 className="font-semibold text-gray-800">
                                    {requester?.name || 'Unknown User'}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    {isRequester ? 'You requested to join' : 'wants to join'}
                                  </p>
                                </div>
                              </div>
                              <p className="text-sm text-gray-700 mb-2">
                                <strong>Project:</strong> {project?.title || 'Unknown Project'}
                              </p>
                              {request.message && (
                                <p className="text-sm text-gray-600 italic">"{request.message}"</p>
                              )}
                            </div>
                            {canAccept && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => acceptCollaborationRequest(request._id || request.id)}
                                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-semibold text-sm"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => rejectCollaborationRequest(request._id || request.id)}
                                  className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 transition-all font-semibold text-sm"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                            {isRequester && request.status === 'pending' && (
                              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-lg text-sm font-semibold">
                                Waiting for approval
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {showAddMemberModal && selectedProject && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full glass-effect animate-slide-up">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={24} />
                  Add Member to Project
                </h2>
                <button
                  onClick={() => {
                    setShowAddMemberModal(false);
                    setSelectedMemberToAdd(null);
                  }}
                  className="p-2 hover:bg-white/30 rounded-xl transition-all duration-200 hover:scale-110"
                >
                  <X size={24} className="text-white" />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select a user to add
                  </label>
                  <select
                    value={selectedMemberToAdd || ''}
                    onChange={(e) => setSelectedMemberToAdd(e.target.value || null)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="">Choose a user...</option>
                    {users
                      .filter(user => {
                        const userId = normalizeId(user.id);
                        const currentUserId = normalizeId(currentUser.id);
                        const projectOwnerId = normalizeId(selectedProject.owner);
                        const isAlreadyMember = selectedProject.members.some(m => 
                          normalizeId(m) === userId
                        );
                        // Don't show current user, project owner, or existing members
                        return userId !== currentUserId && 
                               userId !== projectOwnerId && 
                               !isAlreadyMember;
                      })
                      .map(user => (
                        <option key={user.id} value={user.id}>
                          {user.avatar} {user.name} ({user.email})
                        </option>
                      ))}
                  </select>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowAddMemberModal(false);
                      setSelectedMemberToAdd(null);
                    }}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addMemberToProject}
                    disabled={!selectedMemberToAdd}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg hover:from-indigo-600 hover:to-purple-600 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Member
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Profile Modal */}
        {showProfileModal && currentUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full glass-effect animate-slide-up">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Users size={24} />
                  Edit Profile
                </h2>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {/* Profile Picture Upload */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border-2 border-indigo-200">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Users size={18} className="text-indigo-600" />
                      Profile Picture
                    </label>
                    <div className="text-center mb-4">
                      <div className="inline-block relative">
                        {profilePicturePreview ? (
                          <div className="relative">
                            <img 
                              src={profilePicturePreview} 
                              alt="Profile" 
                              className="w-32 h-32 rounded-full object-cover border-4 border-indigo-300 shadow-lg"
                            />
                            <button
                              onClick={removeProfilePicture}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                              title="Remove picture"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="w-32 h-32 rounded-full bg-white border-4 border-indigo-300 shadow-lg flex items-center justify-center">
                            <span className="text-6xl">{profileForm.avatar}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-2">
                        {profilePicturePreview ? 'Profile Picture' : 'Avatar Emoji'}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfilePictureChange}
                          className="hidden"
                        />
                        <span className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:scale-105 inline-block">
                          {profilePicturePreview ? 'Change Picture' : 'Upload Picture'}
                        </span>
                      </label>
                      {profilePicturePreview && (
                        <button
                          onClick={removeProfilePicture}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          Remove Picture
                        </button>
                      )}
                      <p className="text-xs text-gray-500">Max size: 2MB (JPG, PNG, GIF)</p>
                    </div>
                  </div>

                  {/* Avatar Selection - Prominent Display */}
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-200">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Users size={18} className="text-blue-600" />
                      Or Choose Avatar Emoji
                    </label>
                    <div className="text-center mb-4">
                      <div className="inline-block p-4 bg-white rounded-full shadow-lg border-4 border-blue-300">
                        <span className="text-6xl">{profileForm.avatar}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-2">Emoji Avatar</p>
                    </div>
                    <div className="flex gap-2 flex-wrap justify-center">
                      {['👤', '👨‍💻', '👩‍💻', '👨‍💼', '👩‍💼', '👨‍🎨', '👩‍🎨', '👨‍🔬', '👩‍🔬', '👨‍🚀', '👩‍🚀', '🎯', '⭐', '🔥', '💎'].map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => setProfileForm({ ...profileForm, avatar: emoji })}
                          className={`text-3xl p-3 rounded-xl transition-all border-2 ${
                            profileForm.avatar === emoji
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 scale-110 shadow-lg border-blue-600'
                              : 'bg-white hover:bg-blue-50 hover:scale-105 border-gray-200 hover:border-blue-300'
                          }`}
                          title={`Select ${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-center text-gray-500 mt-3">Click an emoji to select your avatar</p>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                      placeholder="Enter your name"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                      placeholder="Enter your email"
                    />
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all glass-effect"
                    >
                      <option value="Member">Member</option>
                      <option value="Developer">Developer</option>
                      <option value="Designer">Designer</option>
                      <option value="Manager">Manager</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Innovator">Innovator</option>
                      <option value="Lead">Lead</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  {/* Points Display (Read-only) */}
                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-700">Points</span>
                      <span className="text-2xl font-bold text-amber-600">{currentUser.points || 0} pts</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">Points are earned through activities</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={updateProfile}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg hover:scale-105"
                    >
                      Save Profile
                    </button>
                    <button
                      onClick={() => setShowProfileModal(false)}
                      className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <nav className="glass-effect border-b border-white/20 sticky top-[73px] z-30 backdrop-blur-xl">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto py-2">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'myProjects', icon: Folder, label: 'My Projects' },
              { id: 'collaborations', icon: GitMerge, label: 'Collaborations' },
              { id: 'leaderboard', icon: Award, label: 'Leaderboard' },
              { id: 'analytics', icon: BarChart3, label: 'Analytics' }
            ].map(nav => {
              const Icon = nav.icon;
              return (
                <button
                  key={nav.id}
                  onClick={() => setCurrentPage(nav.id)}
                  className={'flex items-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 whitespace-nowrap font-medium ' + (
                    currentPage === nav.id 
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105' 
                      : 'text-gray-700 hover:bg-white/50 hover:scale-105'
                  )}
                >
                  <Icon size={18} />
                  <span>{nav.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {currentPage === 'leaderboard' && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <h1 className="text-5xl font-extrabold mb-3">
                <span className="gradient-text">🏆 Leaderboard</span>
              </h1>
              <p className="text-lg text-gray-600">Celebrating top contributors and achievers</p>
            </div>
            
            <div className="glass-effect rounded-3xl shadow-2xl p-8 backdrop-blur-xl">
              <div className="space-y-4">
                {users
                  .sort((a, b) => (b.points || 0) - (a.points || 0))
                  .map((user, index) => (
                    <div
                      key={user.id}
                      className={'flex items-center gap-6 p-6 rounded-2xl transition-all duration-300 card-hover ' + (
                        index < 3 
                          ? 'bg-gradient-to-r from-amber-100/50 via-yellow-100/50 to-amber-100/50 border-2 border-amber-300/50 shadow-lg' 
                          : 'bg-white/30 border border-white/20'
                      )}
                    >
                      <div className={'text-3xl font-bold w-12 text-center ' + (
                        index === 0 ? 'text-amber-600' : 
                        index === 1 ? 'text-gray-400' : 
                        index === 2 ? 'text-amber-700' : 'text-gray-400'
                      )}>
                        #{index + 1}
                      </div>
                      <div className="text-5xl transform hover:scale-110 transition-transform">{user.avatar}</div>
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-800 mb-1">{user.name}</h3>
                        <p className="text-sm text-gray-600 font-medium">{user.role}</p>
                      </div>
                      <div className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-xl shadow-lg">
                        <Award size={28} className="text-white" />
                        <div>
                          <span className="text-3xl font-extrabold text-white block leading-none">{user.points}</span>
                          <span className="text-xs text-white/90 font-medium">points</span>
                        </div>
                      </div>
                      {index === 0 && <span className="text-4xl animate-bounce">🥇</span>}
                      {index === 1 && <span className="text-4xl">🥈</span>}
                      {index === 2 && <span className="text-4xl">🥉</span>}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {currentPage === 'analytics' && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <h1 className="text-5xl font-extrabold mb-3">
                <span className="gradient-text">📊 Analytics</span>
              </h1>
              <p className="text-lg text-gray-600">Your productivity insights and performance metrics</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="glass-effect rounded-2xl shadow-xl p-6 card-hover border border-white/20 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Total Projects</h3>
                  <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl">
                    <Folder size={24} className="text-white" />
                  </div>
                </div>
                <p className="text-5xl font-extrabold gradient-text">{stats.totalProjects}</p>
              </div>

              <div className="glass-effect rounded-2xl shadow-xl p-6 card-hover border border-white/20 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Active</h3>
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
                    <Activity size={24} className="text-white" />
                  </div>
                </div>
                <p className="text-5xl font-extrabold text-green-600">{stats.activeProjects}</p>
              </div>

              <div className="glass-effect rounded-2xl shadow-xl p-6 card-hover border border-white/20 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Completed</h3>
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                    <CheckSquare size={24} className="text-white" />
                  </div>
                </div>
                <p className="text-5xl font-extrabold text-purple-600">{stats.completedTasks}</p>
              </div>

              <div className="glass-effect rounded-2xl shadow-xl p-6 card-hover border border-white/20 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Pending</h3>
                  <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl">
                    <Clock size={24} className="text-white" />
                  </div>
                </div>
                <p className="text-5xl font-extrabold text-amber-600">{stats.pendingTasks}</p>
              </div>
            </div>

            <div className="glass-effect rounded-2xl shadow-xl p-8 border border-white/20 backdrop-blur-xl">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">Project Distribution</h3>
              <div className="space-y-6">
                {['Development', 'Design', 'Marketing', 'Research', 'Education'].map(category => {
                  const count = projects.filter(p => p.category === category && p.members.includes(currentUser.id)).length;
                  const percentage = stats.totalProjects > 0 ? (count / stats.totalProjects) * 100 : 0;
                  return (
                    <div key={category} className="animate-slide-up">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">{category}</span>
                        <span className="text-sm font-bold text-gray-600">{count} projects</span>
                      </div>
                      <div className="w-full bg-gray-200/50 rounded-full h-4 overflow-hidden shadow-inner">
                        <div 
                          className={'h-4 rounded-full transition-all duration-1000 shadow-lg ' + getCategoryColor(category).split(' ')[0]}
                          style={{ width: percentage + '%' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {(currentPage === 'home' || currentPage === 'myProjects' || currentPage === 'collaborations') && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-5xl font-extrabold mb-3">
                    <span className="gradient-text">
                      {currentPage === 'home' && 'All Projects'}
                      {currentPage === 'myProjects' && 'My Projects'}
                      {currentPage === 'collaborations' && 'Collaborations'}
                    </span>
                  </h1>
                  <p className="text-lg text-gray-600">
                    {currentPage === 'home' && 'Explore and join exciting projects'}
                    {currentPage === 'myProjects' && 'Manage and track your personal projects'}
                    {currentPage === 'collaborations' && 'Work together on team projects'}
                  </p>
                </div>
                <div className="flex gap-3">
                  {currentPage === 'myProjects' && (
                    <button
                      onClick={() => openModal('add')}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:scale-105 transition-all duration-300 font-bold"
                    >
                      <Plus size={20} />
                      <span>New Project</span>
                    </button>
                  )}
                  {currentPage === 'home' && (
                    <button
                      onClick={() => openModal('collab')}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 shadow-lg hover:scale-105 transition-all duration-300 font-bold"
                    >
                      <FolderPlus size={20} />
                      <span>Create Collaboration</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 placeholder-gray-500 font-medium"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-6 py-4 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="Development">Development</option>
                  <option value="Design">Design</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Research">Research</option>
                  <option value="Education">Education</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getFilteredProjects().map((project, index) => {
                const owner = getUserById(project.owner);
                const isOwner = project.owner === currentUser.id;
                const isMember = project.members.includes(currentUser.id);
                
                return (
                  <div 
                    key={project.id} 
                    className="glass-effect rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 card-hover backdrop-blur-xl animate-slide-up"
                    style={{animationDelay: `${index * 0.1}s`}}
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <h3 className="font-bold text-xl text-gray-800">{project.title}</h3>
                            {project.type === 'collaborative' && (
                              <div className="p-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                                <GitMerge size={14} className="text-white" />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mb-3 flex-wrap">
                            <span className={'px-3 py-1.5 rounded-lg text-xs font-bold ' + getCategoryColor(project.category)}>
                              {project.category}
                            </span>
                            {project.priority && (
                              <span className={'px-3 py-1.5 rounded-lg text-xs font-bold ' + getPriorityColor(project.priority)}>
                                {project.priority}
                              </span>
                            )}
                          </div>
                        </div>
                        {isOwner && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => openModal('edit', project)}
                              className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 hover:scale-110"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(project.id)}
                              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-gray-700 text-sm mb-5 line-clamp-3 font-medium leading-relaxed">{project.description}</p>

                      {project.progress > 0 && (
                        <div className="mb-5">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">Progress</span>
                            <span className="text-xs font-bold text-indigo-600">{project.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200/50 rounded-full h-3 overflow-hidden shadow-inner">
                            <div 
                              className="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg transition-all duration-500"
                              style={{ width: project.progress + '%' }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2 mb-4 p-3 bg-white/30 rounded-lg">
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">Owner:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{owner?.avatar}</span>
                          <span className="text-sm font-bold text-gray-800">{owner?.name}</span>
                        </div>
                      </div>

                      {project.deadline && (
                        <div className="flex items-center gap-2 mb-4 text-sm text-gray-700 p-3 bg-white/30 rounded-lg">
                          <Calendar size={16} className="text-indigo-600" />
                          <span className="font-medium">Due: {new Date(project.deadline).toLocaleDateString()}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-white/20">
                        <div className="flex items-center gap-2 px-3 py-2 bg-white/30 rounded-lg">
                          <Users size={18} className="text-indigo-600" />
                          <span className="text-sm font-bold text-gray-800">{project.members.length} Members</span>
                        </div>
                        <div className="flex gap-2">
                          {isMember && (
                            <button
                              onClick={() => openModal('details', project)}
                              className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:scale-105 transition-all duration-300 font-bold"
                            >
                              <MessageSquare size={16} />
                              <span>View</span>
                            </button>
                          )}
                          {!isMember && !isOwner && (
                            <button
                              onClick={() => sendCollaborationRequest(project.id)}
                              className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 shadow-lg hover:scale-105 transition-all duration-300 font-bold"
                            >
                              <UserPlus size={16} />
                              <span>Request to Join</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {getFilteredProjects().length === 0 && (
              <div className="text-center py-16">
                <div className="text-8xl mb-6 animate-float">📂</div>
                <h3 className="text-3xl font-bold text-gray-800 mb-3">No projects found</h3>
                <p className="text-lg text-gray-600 mb-6">
                  {searchTerm ? 'Try different search terms' : 'Create your first project to get started'}
                </p>
                {!searchTerm && currentPage === 'myProjects' && (
                  <button
                    onClick={() => openModal('add')}
                    className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:scale-105 transition-all duration-300 font-bold text-lg"
                  >
                    Create Your First Project
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-slide-up">
          <div className="glass-effect rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto backdrop-blur-xl border border-white/20">
            <div className="p-6 border-b border-white/20 flex items-center justify-between sticky top-0 glass-effect backdrop-blur-xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
              <h2 className="text-2xl font-bold gradient-text">
                {modalType === 'add' && 'Create Project'}
                {modalType === 'edit' && 'Edit Project'}
                {modalType === 'collab' && 'New Collaboration'}
                {modalType === 'details' && selectedProject?.title}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-white/30 rounded-xl transition-all duration-200 hover:scale-110">
                <X size={24} className="text-gray-700" />
              </button>
            </div>

            {modalType === 'details' && selectedProject && (
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <CheckSquare size={20} />
                      Tasks
                    </h3>
                    
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <input
                        type="text"
                        placeholder="Task title..."
                        value={taskForm.title}
                        onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg mb-2"
                      />
                      <div className="flex gap-2 mb-2">
                        <select
                          value={taskForm.assignedTo || ''}
                          onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value ? parseInt(e.target.value) : null })}
                          className="flex-1 px-3 py-2 border rounded-lg"
                        >
                          <option value="">Assign to...</option>
                          {selectedProject.members.map(memberId => {
                            const member = getUserById(memberId);
                            return <option key={memberId} value={memberId}>{member?.name}</option>;
                          })}
                        </select>
                        <select
                          value={taskForm.priority}
                          onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                          className="px-3 py-2 border rounded-lg"
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={taskForm.dueDate}
                          onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                          className="flex-1 px-3 py-2 border rounded-lg"
                        />
                        <button onClick={addTask} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
                          Add
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {tasks.filter(t => t.projectId === selectedProject.id).map(task => {
                        const assignee = getUserById(task.assignedTo);
                        return (
                          <div key={task.id} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium">{task.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-gray-500">{assignee?.name}</span>
                                  <span className={'text-xs px-2 py-0.5 rounded ' + getPriorityColor(task.priority)}>
                                    {task.priority}
                                  </span>
                                  {task.dueDate && (
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <Calendar size={12} />
                                      {new Date(task.dueDate).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <button onClick={() => deleteTask(task.id)} className="p-1 text-gray-400 hover:text-red-600">
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => updateTaskStatus(task.id, 'todo')}
                                className={'px-2 py-1 text-xs rounded ' + (task.status === 'todo' ? 'bg-gray-300' : 'bg-gray-200')}
                              >
                                To Do
                              </button>
                              <button
                                onClick={() => updateTaskStatus(task.id, 'inprogress')}
                                className={'px-2 py-1 text-xs rounded ' + (task.status === 'inprogress' ? 'bg-blue-500 text-white' : 'bg-gray-200')}
                              >
                                In Progress
                              </button>
                              <button
                                onClick={() => updateTaskStatus(task.id, 'done')}
                                className={'px-2 py-1 text-xs rounded ' + (task.status === 'done' ? 'bg-green-500 text-white' : 'bg-gray-200')}
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {tasks.filter(t => t.projectId === selectedProject.id).length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <p>No tasks yet</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <MessageSquare size={20} />
                      Chat
                    </h3>
                    
                    <div className="border rounded-lg overflow-hidden">
                      <div className="h-96 overflow-y-auto p-4 bg-gray-50 space-y-3">
                        {messages.filter(m => m.projectId === selectedProject.id).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)).map(message => {
                          const sender = getUserById(message.userId);
                          const isMe = message.userId === currentUser.id;
                          return (
                            <div key={message.id} className={'flex gap-2 ' + (isMe ? 'flex-row-reverse' : '')}>
                              <div className="text-2xl">{sender?.avatar}</div>
                              <div className={'max-w-xs ' + (isMe ? 'text-right' : '')}>
                                <div className="text-xs text-gray-500 mb-1">{sender?.name}</div>
                                <div className={'inline-block px-3 py-2 rounded-lg ' + (isMe ? 'bg-indigo-600 text-white' : 'bg-white')}>
                                  <p className="text-sm">{message.text}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {messages.filter(m => m.projectId === selectedProject.id).length === 0 && (
                          <div className="text-center py-8 text-gray-500">
                            <p>No messages yet</p>
                          </div>
                        )}
                      </div>
                      <div className="p-4 bg-white border-t flex gap-2">
                        <input
                          type="text"
                          placeholder="Type message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                          className="flex-1 px-4 py-2 border rounded-lg"
                        />
                        <button onClick={sendMessage} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
                          <Send size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Team Members</h4>
                        {(() => {
                          if (!currentUser || !selectedProject) return null;
                          if (selectedProject.type !== 'collaborative') return null;
                          
                          const projectOwnerId = normalizeId(selectedProject.owner);
                          const currentUserId = normalizeId(currentUser.id);
                          const isOwner = projectOwnerId === currentUserId;
                          
                          // Debug logging
                          console.log('Add Member Button Check:', {
                            projectType: selectedProject.type,
                            projectOwnerId,
                            currentUserId,
                            isOwner,
                            selectedProjectOwner: selectedProject.owner,
                            currentUserIdRaw: currentUser.id,
                            projectOwnerRaw: selectedProject.owner
                          });
                          
                          if (!isOwner) return null;
                          
                          return (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                console.log('Add Member button clicked');
                                setShowAddMemberModal(true);
                              }}
                              className="px-3 py-1.5 text-sm bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg hover:from-indigo-600 hover:to-purple-600 transition-all font-semibold flex items-center gap-1"
                            >
                              <UserPlus size={16} />
                              Add Member
                            </button>
                          );
                        })()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.members.map(memberId => {
                          const member = getUserById(memberId);
                          return (
                            <div key={memberId} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border">
                              <span className="text-xl">{member?.avatar}</span>
                              <span className="text-sm font-medium">{member?.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(modalType === 'add' || modalType === 'edit' || modalType === 'collab') && (
              <div className="p-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium"
                      placeholder="Project title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Description *</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium resize-none"
                      rows="4"
                      placeholder="Describe your project"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium cursor-pointer"
                      >
                        <option>Development</option>
                        <option>Design</option>
                        <option>Marketing</option>
                        <option>Research</option>
                        <option>Education</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Priority</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className="w-full px-4 py-3 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium cursor-pointer"
                      >
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Deadline</label>
                      <input
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        className="w-full px-4 py-3 glass-effect border border-white/20 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none backdrop-blur-xl text-gray-800 font-medium"
                      />
                    </div>
                  </div>

                  {(modalType === 'collab' || modalType === 'edit') && (
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Collaborators {modalType === 'collab' && '*'}
                      </label>
                      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                        {users.filter(u => u.id !== currentUser.id).map(user => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => toggleUserSelection(user.id)}
                            className={'flex items-center gap-2 p-3 rounded-lg border-2 ' + (
                              selectedUsers.includes(user.id) ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                            )}
                          >
                            <span className="text-2xl">{user.avatar}</span>
                            <div className="text-left">
                              <div className="text-sm font-medium">{user.name}</div>
                              <div className="text-xs text-gray-500">{user.role}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                      {modalType === 'collab' && selectedUsers.length === 0 && (
                        <p className="text-sm text-red-600 mt-2">Select at least one collaborator</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-4 mt-8 pt-6 border-t border-white/20">
                  <button onClick={closeModal} className="flex-1 px-6 py-3 glass-effect border border-white/20 rounded-xl hover:bg-white/30 font-bold text-gray-700 transition-all duration-300 hover:scale-105">
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={modalType === 'collab' && selectedUsers.length === 0}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 shadow-lg hover:scale-105 transition-all duration-300 font-bold text-lg"
                  >
                    {modalType === 'add' && 'Create Project'}
                    {modalType === 'edit' && 'Save Changes'}
                    {modalType === 'collab' && 'Create Collaboration'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CollaborativeProjectApp;

