import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const assetsDir = path.resolve('assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Full bleed 1024x1024 icon SVG
const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6A1228" />
      <stop offset="1" stop-color="#220611" />
    </linearGradient>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0A8" />
      <stop offset="0.5" stop-color="#FFC21A" />
      <stop offset="1" stop-color="#FF8A00" />
    </linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF3DC" />
      <stop offset="0.5" stop-color="#F2D8A8" />
      <stop offset="1" stop-color="#D9AB62" />
    </linearGradient>
    <clipPath id="u"><polygon points="0,0 100,0 100,34 0,66" /></clipPath>
    <clipPath id="l"><polygon points="0,66 100,34 100,100 0,100" /></clipPath>
  </defs>
  <rect width="100" height="100" fill="url(#bg)" />
  <g transform="translate(3.4,-3.2)"><g clip-path="url(#u)"><circle cx="50" cy="50" r="35" fill="url(#t)" /></g></g>
  <g transform="translate(-3.4,3.2)"><g clip-path="url(#l)"><circle cx="50" cy="50" r="35" fill="url(#b)" /></g></g>
</svg>
`;

// Adaptive icon foreground (transparent background, padded)
const adaptiveForegroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0A8" />
      <stop offset="0.5" stop-color="#FFC21A" />
      <stop offset="1" stop-color="#FF8A00" />
    </linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF3DC" />
      <stop offset="0.5" stop-color="#F2D8A8" />
      <stop offset="1" stop-color="#D9AB62" />
    </linearGradient>
    <clipPath id="u"><polygon points="0,0 100,0 100,34 0,66" /></clipPath>
    <clipPath id="l"><polygon points="0,66 100,34 100,100 0,100" /></clipPath>
  </defs>
  <g transform="translate(50, 50) scale(0.72) translate(-50, -50)">
    <g transform="translate(3.4,-3.2)"><g clip-path="url(#u)"><circle cx="50" cy="50" r="35" fill="url(#t)" /></g></g>
    <g transform="translate(-3.4,3.2)"><g clip-path="url(#l)"><circle cx="50" cy="50" r="35" fill="url(#b)" /></g></g>
  </g>
</svg>
`;

// Adaptive monochrome icon (white on transparent)
const adaptiveMonochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="u"><polygon points="0,0 100,0 100,34 0,66" /></clipPath>
    <clipPath id="l"><polygon points="0,66 100,34 100,100 0,100" /></clipPath>
  </defs>
  <g transform="translate(50, 50) scale(0.72) translate(-50, -50)">
    <g transform="translate(3.4,-3.2)"><g clip-path="url(#u)"><circle cx="50" cy="50" r="35" fill="#FFFFFF" /></g></g>
    <g transform="translate(-3.4,3.2)"><g clip-path="url(#l)"><circle cx="50" cy="50" r="35" fill="#FFFFFF" opacity="0.8" /></g></g>
  </g>
</svg>
`;

// Splash image (logo on #150509)
const splashSvg = `
<svg width="1242" height="2688" viewBox="0 0 1242 2688" xmlns="http://www.w3.org/2000/svg">
  <rect width="1242" height="2688" fill="#150509" />
  <g transform="translate(471, 1194) scale(3.0)">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6A1228" />
        <stop offset="1" stop-color="#220611" />
      </linearGradient>
      <linearGradient id="t" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FFF0A8" />
        <stop offset="0.5" stop-color="#FFC21A" />
        <stop offset="1" stop-color="#FF8A00" />
      </linearGradient>
      <linearGradient id="b" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FFF3DC" />
        <stop offset="0.5" stop-color="#F2D8A8" />
        <stop offset="1" stop-color="#D9AB62" />
      </linearGradient>
      <clipPath id="u"><polygon points="0,0 100,0 100,34 0,66" /></clipPath>
      <clipPath id="l"><polygon points="0,66 100,34 100,100 0,100" /></clipPath>
    </defs>
    <rect width="100" height="100" rx="24" fill="url(#bg)" />
    <g transform="translate(3.4,-3.2)"><g clip-path="url(#u)"><circle cx="50" cy="50" r="35" fill="url(#t)" /></g></g>
    <g transform="translate(-3.4,3.2)"><g clip-path="url(#l)"><circle cx="50" cy="50" r="35" fill="url(#b)" /></g></g>
  </g>
</svg>
`;

async function generate() {
  console.log('Generating Kadr app assets...');

  // 1. icon.png (1024x1024)
  await sharp(Buffer.from(iconSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('Generated assets/icon.png');

  // 2. adaptive-icon.png (Android foreground)
  await sharp(Buffer.from(adaptiveForegroundSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('Generated assets/adaptive-icon.png');

  // 3. adaptive-icon-monochrome.png
  await sharp(Buffer.from(adaptiveMonochromeSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon-monochrome.png'));
  console.log('Generated assets/adaptive-icon-monochrome.png');

  // 4. splash.png
  await sharp(Buffer.from(splashSvg))
    .resize(1242, 2688)
    .png()
    .toFile(path.join(assetsDir, 'splash.png'));
  console.log('Generated assets/splash.png');

  // 5. favicon.png (48x48)
  await sharp(Buffer.from(iconSvg))
    .resize(48, 48)
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));
  console.log('Generated assets/favicon.png');

  console.log('All store assets successfully created.');
}

generate().catch(err => {
  console.error('Error generating assets:', err);
  process.exit(1);
});

