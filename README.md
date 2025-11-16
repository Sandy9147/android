# ProjectFlow - Modern Collaborative Project Management

A beautiful, modern project management platform built with React, Vite, Tailwind CSS, and Supabase.

## Features

- 🎨 **Modern UI/UX** - Glassmorphism design with smooth animations
- 👥 **Collaborative Projects** - Work together with team members
- ✅ **Task Management** - Create, assign, and track tasks
- 💬 **Real-time Chat** - Communicate within projects
- 🔔 **Notifications** - Stay updated with real-time notifications
- 📊 **Analytics** - Track your productivity and project progress
- 🏆 **Gamification** - Earn points for completing tasks
- 📱 **Responsive Design** - Works on all devices

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Real-time)
- **Icons**: Lucide React
- **Storage**: Supabase Database (with localStorage fallback)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase (Optional but Recommended)

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Get your API keys from Settings → API
4. Create a `.env` file in the root:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

5. Run the SQL script from `SUPABASE_SETUP.md` in the Supabase SQL Editor

**Note**: The app works without Supabase (uses localStorage), but Supabase enables:
- Real-time collaboration
- Data persistence across devices
- Multi-user support
- Better scalability

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4. Build for Production

```bash
npm run build
```

## Project Structure

```
├── src/
│   ├── lib/
│   │   └── supabase.js       # Supabase client & helpers
│   ├── CollaborativeProjectApp.jsx  # Main app component
│   ├── App.jsx               # App wrapper
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── public/                   # Static assets
├── SUPABASE_SETUP.md         # Database setup guide
└── package.json
```

## Features in Detail

### Projects
- Create personal or collaborative projects
- Set categories, priorities, and deadlines
- Track progress with visual indicators
- Invite team members

### Tasks
- Create tasks within projects
- Assign to team members
- Set priorities and due dates
- Track status (To Do, In Progress, Done)

### Real-time Collaboration
- Live updates when team members make changes
- Real-time chat within projects
- Instant notifications

### Analytics
- View project statistics
- Track completed tasks
- Monitor productivity metrics

## Environment Variables

Create a `.env` file:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Troubleshooting

### Supabase Connection Issues
- Check your `.env` file has correct values
- Verify database tables are created (see `SUPABASE_SETUP.md`)
- Check browser console for errors
- Ensure RLS policies are set correctly

### App Falls Back to localStorage
- This is normal if Supabase isn't configured
- App will work but without real-time features
- Check console for connection errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your hackathon or portfolio!

## Support

For issues or questions:
1. Check `SUPABASE_SETUP.md` for database setup
2. Review browser console for errors
3. Ensure all dependencies are installed

---

Built with ❤️ for modern collaboration


