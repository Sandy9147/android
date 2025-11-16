const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');

// Get all tasks (with optional project filter)
router.get('/', async (req, res) => {
  try {
    const { projectId, assignedTo, status } = req.query;
    let query = {};
    
    if (projectId) {
      query.projectId = projectId;
    }
    
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }
    
    if (status) {
      query.status = status;
    }
    
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name avatar email')
      .populate('createdBy', 'name avatar email')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name avatar email')
      .populate('createdBy', 'name avatar email')
      .populate('projectId', 'title');
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create task
router.post('/', async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    
    // Award 3 points for creating a task
    const User = require('../models/User');
    const creator = await User.findById(task.createdBy);
    if (creator) {
      creator.points = (creator.points || 0) + 3;
      await creator.save();
    }
    
    // Update project progress
    await updateProjectProgress(task.projectId);
    
    // Create notification if task is assigned to someone else
    if (task.assignedTo && task.assignedTo.toString() !== task.createdBy.toString()) {
      const Notification = require('../models/Notification');
      const notification = new Notification({
        userId: task.assignedTo,
        type: 'task',
        message: `New task assigned to you: ${task.title}`,
        projectId: task.projectId
      });
      await notification.save();
    }
    
    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name avatar email')
      .populate('createdBy', 'name avatar email')
      .populate('projectId', 'title');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const oldTask = await Task.findById(req.params.id);
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('assignedTo', 'name avatar email')
    .populate('createdBy', 'name avatar email')
    .populate('projectId', 'title');
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Award 15 points when task is marked as done
    if (req.body.status === 'done' && oldTask.status !== 'done') {
      const User = require('../models/User');
      const Notification = require('../models/Notification');
      
      if (task.assignedTo) {
        const assignee = await User.findById(task.assignedTo);
        if (assignee) {
          assignee.points = (assignee.points || 0) + 15;
          await assignee.save();
          
          const notification = new Notification({
            userId: task.assignedTo,
            type: 'success',
            message: `Task completed! You earned 15 points!`,
            projectId: task.projectId
          });
          await notification.save();
        }
      }
    }
    
    // Update project progress
    await updateProjectProgress(task.projectId);
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const projectId = task.projectId;
    await Task.findByIdAndDelete(req.params.id);
    
    // Update project progress
    await updateProjectProgress(projectId);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to update project progress
async function updateProjectProgress(projectId) {
  try {
    const tasks = await Task.find({ projectId });
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    await Project.findByIdAndUpdate(projectId, { progress });
  } catch (error) {
    console.error('Error updating project progress:', error);
  }
}

module.exports = router;

