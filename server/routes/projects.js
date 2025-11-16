const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');

// Get all projects (with optional user filter)
router.get('/', async (req, res) => {
  try {
    const { userId, type, category } = req.query;
    let query = {};
    
    if (userId) {
      query.$or = [
        { owner: userId },
        { members: userId }
      ];
    }
    
    if (type) {
      query.type = type;
    }
    
    if (category) {
      query.category = category;
    }
    
    const projects = await Project.find(query)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get project by ID
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email');
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Get project analytics
    const tasks = await Task.find({ projectId: project._id });
    const analytics = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'done').length,
      inProgressTasks: tasks.filter(t => t.status === 'inprogress').length,
      todoTasks: tasks.filter(t => t.status === 'todo').length
    };
    
    res.json({ project, analytics });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create project
router.post('/', async (req, res) => {
  try {
    const project = new Project(req.body);
    await project.save();
    
    // Award 10 points for creating a project
    const User = require('../models/User');
    const owner = await User.findById(project.owner);
    if (owner) {
      owner.points = (owner.points || 0) + 10;
      await owner.save();
    }
    
    // Create notification
    const Notification = require('../models/Notification');
    const notification = new Notification({
      userId: project.owner,
      type: 'success',
      message: 'Project created successfully! You earned 10 points!',
      projectId: project._id
    });
    await notification.save();
    
    const populated = await Project.findById(project._id)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update project
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('owner', 'name avatar email')
    .populate('members', 'name avatar email');
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete project
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Delete related tasks and messages
    await Task.deleteMany({ projectId: project._id });
    const Message = require('../models/Message');
    await Message.deleteMany({ projectId: project._id });
    
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join project (direct join - for public projects)
router.post('/:id/join', async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (!project.members.includes(userId)) {
      project.members.push(userId);
      await project.save();
      
      // Award points for joining
      const User = require('../models/User');
      const user = await User.findById(userId);
      if (user) {
        user.points = (user.points || 0) + 5;
        await user.save();
      }
      
      // Create notifications
      const Notification = require('../models/Notification');
      const userNotification = new Notification({
        userId: userId,
        type: 'success',
        message: `You joined the project! You earned 5 points!`,
        projectId: project._id
      });
      await userNotification.save();
      
      const ownerNotification = new Notification({
        userId: project.owner,
        type: 'join',
        message: `${user.name} joined your project`,
        projectId: project._id
      });
      await ownerNotification.save();
    }
    
    const populated = await Project.findById(project._id)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email');
    
    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add member to project
router.post('/:id/members', async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Check if user is already a member
    const isAlreadyMember = project.members.some(m => m.toString() === userId);
    if (isAlreadyMember) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }
    
    // Add user to members array
    project.members.push(userId);
    await project.save();
    
    // Create notifications
    const User = require('../models/User');
    const Notification = require('../models/Notification');
    
    const addedUser = await User.findById(userId);
    if (addedUser) {
      // Notify the added user
      const userNotification = new Notification({
        userId: userId,
        type: 'collab',
        message: `You were added to the project "${project.title}"`,
        projectId: project._id
      });
      await userNotification.save();
      
      // Notify project owner
      const ownerNotification = new Notification({
        userId: project.owner,
        type: 'info',
        message: `${addedUser.name} was added to your project`,
        projectId: project._id
      });
      await ownerNotification.save();
      
      // Notify other members
      for (const memberId of project.members) {
        if (memberId.toString() !== userId && memberId.toString() !== project.owner.toString()) {
          const memberNotification = new Notification({
            userId: memberId,
            type: 'info',
            message: `${addedUser.name} was added to the project "${project.title}"`,
            projectId: project._id
          });
          await memberNotification.save();
        }
      }
    }
    
    const populated = await Project.findById(project._id)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email');
    
    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search projects
router.get('/search/query', async (req, res) => {
  try {
    const { q, userId } = req.query;
    let query = {
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ]
    };
    
    if (userId) {
      query.$and = [
        {
          $or: [
            { owner: userId },
            { members: userId }
          ]
        }
      ];
    }
    
    const projects = await Project.find(query)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

