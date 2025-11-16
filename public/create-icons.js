// This is a helper script to create PWA icons
// Run this with Node.js to generate icons
// Or use an online tool like https://realfavicongenerator.net/

const fs = require('fs');
const path = require('path');

// Simple SVG icon as base (you can replace this with your actual logo)
const iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#4f46e5" rx="100"/>
  <text x="256" y="320" font-family="Arial, sans-serif" font-size="200" font-weight="bold" fill="white" text-anchor="middle">PF</text>
</svg>`;

console.log('To create PWA icons:');
console.log('1. Use an online tool like https://realfavicongenerator.net/');
console.log('2. Or use ImageMagick: convert your-logo.png -resize 192x192 pwa-192x192.png');
console.log('3. Create both 192x192 and 512x512 PNG files');
console.log('4. Place them in the /public folder');

