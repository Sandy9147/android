const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const CollaborationRequest = require('../models/CollaborationRequest');
const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Get all requests for a user (as owner, member, or requester)
router.get('/', async (req, res) => {
  try {
    const { userId, projectId, status } = req.query;
    let query = {};
    
    if (userId) {
      // Convert userId to ObjectId for proper matching
      let userObjectId;
      try {
        userObjectId = new mongoose.Types.ObjectId(userId);
      } catch (e) {
        userObjectId = userId; // Fallback to string if conversion fails
      }
      
      // Get requests where user is owner, member, or requester
      const userProjects = await Project.find({
        $or: [
          { owner: userObjectId },
          { members: userObjectId }
        ]
      }).select('_id');
      
      const projectIds = userProjects.map(p => p._id);
      
      // Build the $or conditions
      const orConditions = [
        { ownerId: userObjectId },
        { requesterId: userObjectId }
      ];
      
      // Only add projectId condition if user has projects
      if (projectIds.length > 0) {
        orConditions.push({ projectId: { $in: projectIds } });
      }
      
      query.$or = orConditions;
    }
    
    if (projectId) {
      // If projectId is specified, it takes precedence
      query.projectId = projectId;
      // Remove $or if projectId is specified to avoid conflicts
      if (query.$or) {
        delete query.$or;
      }
    }
    
    if (status) {
      query.status = status;
    }
    
    const requests = await CollaborationRequest.find(query)
      .populate({
        path: 'projectId',
        select: 'title description owner members',
        populate: {
          path: 'owner',
          select: 'name avatar email _id'
        }
      })
      .populate('requesterId', 'name avatar email _id')
      .populate('ownerId', 'name avatar email _id')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create collaboration request
router.post('/', async (req, res) => {
  try {
    const { projectId, requesterId, message } = req.body;
    
    // Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Check if user is already a member
    if (project.members.includes(requesterId)) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }
    
    // Check if request already exists
    const existingRequest = await CollaborationRequest.findOne({
      projectId,
      requesterId,
      status: 'pending'
    });
    
    if (existingRequest) {
      return res.status(400).json({ error: 'Request already pending' });
    }
    
    const request = new CollaborationRequest({
      projectId,
      requesterId,
      ownerId: project.owner,
      message: message || ''
    });
    
    await request.save();
    
    // Create notifications for all project team members (owner + members)
    const requester = await User.findById(requesterId);
    const allMembers = [project.owner, ...(project.members || [])];
    const uniqueMembers = [...new Set(allMembers.map(m => m.toString()))];
    
    for (const memberId of uniqueMembers) {
      const notification = new Notification({
        userId: memberId,
        type: 'collab',
        message: `${requester.name} wants to join the project "${project.title}"`,
        projectId: projectId
      });
      await notification.save();
    }
    
    const populated = await CollaborationRequest.findById(request._id)
      .populate('projectId', 'title description')
      .populate('requesterId', 'name avatar email')
      .populate('ownerId', 'name avatar email');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Accept collaboration request
router.post('/:id/accept', async (req, res) => {
  try {
    const { acceptedBy } = req.body; // User ID of the person accepting
    const request = await CollaborationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }
    
    // Verify that the person accepting is a project member
    const project = await Project.findById(request.projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Convert acceptedBy to ObjectId for proper comparison
    let acceptedByObjectId;
    try {
      acceptedByObjectId = new mongoose.Types.ObjectId(acceptedBy);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    
    const isOwner = project.owner.toString() === acceptedBy || 
                    project.owner.toString() === acceptedByObjectId.toString() ||
                    project.owner.equals(acceptedByObjectId);
    const isMember = project.members.some(m => 
      m.toString() === acceptedBy || 
      m.toString() === acceptedByObjectId.toString() ||
      m.equals(acceptedByObjectId)
    );
    
    if (!isOwner && !isMember) {
      return res.status(403).json({ error: 'Only project team members can accept requests' });
    }
    
    // Update request status
    request.status = 'accepted';
    await request.save();
    
    // Add requester to project members
    if (!project.members.includes(request.requesterId)) {
      project.members.push(request.requesterId);
      await project.save();
    }
    
    // Award points
    // Acceptor gets points for accepting collaboration (only if owner)
    if (isOwner) {
      const owner = await User.findById(acceptedBy);
      owner.points = (owner.points || 0) + 5;
      await owner.save();
    }
    
    // Requester gets points for joining
    const requester = await User.findById(request.requesterId);
    requester.points = (requester.points || 0) + 10;
    await requester.save();
    
    // Create notifications for all project members
    const allMembers = [project.owner, ...(project.members || []), request.requesterId];
    const uniqueMembers = [...new Set(allMembers.map(m => m.toString()))];
    
    for (const memberId of uniqueMembers) {
      let message = '';
      if (memberId === request.requesterId.toString()) {
        message = `Your collaboration request was accepted! You earned 10 points!`;
      } else if (memberId === acceptedBy) {
        message = isOwner 
          ? `You accepted the collaboration request. You earned 5 points!`
          : `You accepted the collaboration request!`;
      } else {
        message = `${requester.name}'s collaboration request was accepted and they joined the project!`;
      }
      
      const notification = new Notification({
        userId: memberId,
        type: 'success',
        message: message,
        projectId: request.projectId
      });
      await notification.save();
    }
    
    const populated = await CollaborationRequest.findById(request._id)
      .populate('projectId', 'title description')
      .populate('requesterId', 'name avatar email')
      .populate('ownerId', 'name avatar email');
    
    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reject collaboration request
router.post('/:id/reject', async (req, res) => {
  try {
    const request = await CollaborationRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }
    
    request.status = 'rejected';
    await request.save();
    
    // Create notification for requester
    const notification = new Notification({
      userId: request.requesterId,
      type: 'info',
      message: 'Your collaboration request was rejected',
      projectId: request.projectId
    });
    await notification.save();
    
    const populated = await CollaborationRequest.findById(request._id)
      .populate('projectId', 'title description')
      .populate('requesterId', 'name avatar email')
      .populate('ownerId', 'name avatar email');
    
    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete/cancel request
router.delete('/:id', async (req, res) => {
  try {
    const request = await CollaborationRequest.findByIdAndDelete(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

