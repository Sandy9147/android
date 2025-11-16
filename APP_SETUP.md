# App Installation Guide

Your application is now configured as a **Progressive Web App (PWA)** that can be installed on mobile devices and desktop computers!

## 🚀 How to Install the App

### On Mobile (Android/iPhone):

1. **Open the app in your mobile browser** (Chrome on Android, Safari on iPhone)
2. **Look for the "Add to Home Screen" prompt** or:
   - **Android (Chrome)**: Tap the menu (3 dots) → "Add to Home Screen" or "Install App"
   - **iPhone (Safari)**: Tap the Share button → "Add to Home Screen"
3. **Confirm installation** - The app will be added to your home screen
4. **Launch the app** - Tap the icon on your home screen to open it like a native app

### On Desktop (Chrome/Edge):

1. **Open the app in Chrome or Edge browser**
2. **Look for the install icon** in the address bar (usually appears after visiting the site)
3. **Click "Install"** when prompted
4. **The app will open in its own window** without browser UI

## 📱 App Features

- ✅ **Works Offline** - Service worker caches the app for offline use
- ✅ **App-like Experience** - Opens in standalone mode (no browser UI)
- ✅ **Fast Loading** - Cached resources load instantly
- ✅ **Push Notifications** - Can receive notifications (when configured)
- ✅ **Home Screen Icon** - Custom icon on your device

## 🎨 Adding App Icons

To add custom app icons:

1. Create two PNG images:
   - `pwa-192x192.png` (192x192 pixels)
   - `pwa-512x512.png` (512x512 pixels)

2. Place them in the `/public` folder

3. You can use online tools like:
   - https://realfavicongenerator.net/
   - https://www.pwabuilder.com/imageGenerator
   - Or design your own logo

## 🔧 Building for Production

```bash
# Build the app
npm run build

# The built files will be in the /dist folder
# Deploy this folder to any web hosting service
```

## 📦 Deployment Options

- **Vercel** - Easy deployment with GitHub integration
- **Netlify** - Great for static sites and PWAs
- **Firebase Hosting** - Google's hosting service
- **GitHub Pages** - Free hosting for public repos
- **Your own server** - Deploy the /dist folder

## 🔐 HTTPS Required

⚠️ **Important**: PWAs require HTTPS to work properly (except on localhost)

- Use a hosting service that provides HTTPS automatically
- Or set up SSL certificate on your own server

## 🧪 Testing Locally

```bash
# Start development server
npm run dev

# The app will be available at http://localhost:5173
# PWA features work on localhost without HTTPS
```

## 📝 Next Steps

1. Create app icons (192x192 and 512x512 PNG files)
2. Build the app: `npm run build`
3. Deploy to a hosting service with HTTPS
4. Test installation on mobile and desktop devices

Your app is ready to be installed! 🎉

