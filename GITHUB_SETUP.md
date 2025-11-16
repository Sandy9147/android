# GitHub Repository Setup Guide

## Step 1: Create a New Repository on GitHub

1. Go to https://github.com/new
2. Enter a repository name (e.g., "collaborative-project-app" or "christ-hackathon")
3. Choose Public or Private
4. **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

## Step 2: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Use these commands in your terminal:

```bash
# Add the remote repository (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Rename branch to main (if needed)
git branch -M main

# Push your code
git push -u origin main
```

## Alternative: Using SSH (if you have SSH keys set up)

```bash
git remote add origin git@github.com:YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

## Quick Commands (Copy and paste after creating repo)

Replace `YOUR_USERNAME` and `REPO_NAME` with your actual GitHub username and repository name:

```bash
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

## What's Included in This Repository

- ✅ Frontend React app with Vite
- ✅ Express.js backend server
- ✅ MongoDB models and routes
- ✅ Complete project management features
- ✅ Collaboration requests system
- ✅ User authentication
- ✅ Task management
- ✅ Real-time messaging
- ✅ Notifications system

## Important Notes

- `.env` files are excluded (they contain sensitive data)
- `node_modules` are excluded (install with `npm install`)
- Make sure to set up your `.env` file with MongoDB connection string
- See `README_BACKEND.md` for setup instructions

