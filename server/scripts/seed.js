const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');

const MONGODB_URI = process.env.MONGODB_URI;

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep existing data)
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create default users
    const users = await User.insertMany([
      {
        name: 'Sandesh Sharma',
        email: 'sandesh@example.com',
        avatar: '👨‍💻',
        role: 'Developer',
        points: 250
      },
      {
        name: 'Lalit Varma',
        email: 'lalit@example.com',
        avatar: '👨‍💼',
        role: 'Manager',
        points: 180
      },
      {
        name: 'Anisha Mandol',
        email: 'anisha@example.com',
        avatar: '👩‍🎨',
        role: 'Designer',
        points: 320
      },
      {
        name: 'Visal G',
        email: 'visal@example.com',
        avatar: '👨‍🔬',
        role: 'Researcher',
        points: 200
      },
      {
        name: 'Rishi',
        email: 'rishi@example.com',
        avatar: '👩‍🚀',
        role: 'Innovator',
        points: 290
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Create sample projects
    const projects = await Project.insertMany([
      {
        title: 'Website Redesign',
        description: 'Complete redesign of company website with modern UI/UX',
        category: 'Design',
        priority: 'High',
        owner: users[1]._id, // Bob
        members: [users[1]._id, users[2]._id], // Bob and Carol
        type: 'collaborative',
        status: 'Active',
        progress: 45
      },
      {
        title: 'Mobile App Development',
        description: 'Build a React Native mobile application for iOS and Android',
        category: 'Development',
        priority: 'High',
        owner: users[0]._id, // Alice
        members: [users[0]._id, users[4]._id], // Alice and Emma
        type: 'collaborative',
        status: 'Active',
        progress: 30
      },
      {
        title: 'Marketing Campaign',
        description: 'Launch new product marketing campaign across social media',
        category: 'Marketing',
        priority: 'Medium',
        owner: users[1]._id, // Bob
        members: [users[1]._id],
        type: 'personal',
        status: 'Active',
        progress: 60
      }
    ]);
    console.log(`✅ Created ${projects.length} projects`);

    // Create sample tasks
    const tasks = await Task.insertMany([
      {
        projectId: projects[0]._id,
        title: 'Design homepage mockup',
        assignedTo: users[2]._id, // Carol
        createdBy: users[1]._id, // Bob
        status: 'done',
        priority: 'High'
      },
      {
        projectId: projects[0]._id,
        title: 'Create color palette',
        assignedTo: users[2]._id, // Carol
        createdBy: users[1]._id, // Bob
        status: 'inprogress',
        priority: 'Medium'
      },
      {
        projectId: projects[1]._id,
        title: 'Set up React Native project',
        assignedTo: users[0]._id, // Alice
        createdBy: users[0]._id, // Alice
        status: 'done',
        priority: 'High'
      },
      {
        projectId: projects[1]._id,
        title: 'Implement navigation',
        assignedTo: users[0]._id, // Alice
        createdBy: users[0]._id, // Alice
        status: 'inprogress',
        priority: 'High'
      },
      {
        projectId: projects[1]._id,
        title: 'Design app icons',
        assignedTo: users[4]._id, // Emma
        createdBy: users[0]._id, // Alice
        status: 'todo',
        priority: 'Medium'
      }
    ]);
    console.log(`✅ Created ${tasks.length} tasks`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Projects: ${projects.length}`);
    console.log(`   - Tasks: ${tasks.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

